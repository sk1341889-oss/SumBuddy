import { useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Download,
  LogOut,
  Search,
  Trash2,
} from 'lucide-react';
import { PRACTICE_INFO, TRANSACTION_TIERS } from '../data/accounting';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
  signInWithGoogle,
  signOutAdmin,
} from '../lib/firebase';

export type QuoteStatus = 'new' | 'contacted' | 'quoted' | 'closed';

export interface StoredQuote {
  id: string;
  mode: 'quote' | 'consultation';
  fullName: string;
  email: string;
  businessName: string;
  phone: string;
  transactionTier: string;
  consultationSlot: string;
  services: string[];
  notes: string;
  status: QuoteStatus;
  adminNotes: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

interface AdminQuotesInboxProps {
  onBackToSite: () => void;
}

const STATUS_OPTIONS: { id: QuoteStatus; label: string }[] = [
  { id: 'new', label: 'New' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'quoted', label: 'Quoted' },
  { id: 'closed', label: 'Closed' },
];

const STATUS_FILTERS: { id: 'all' | QuoteStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  ...STATUS_OPTIONS,
];

function formatTimestamp(ts: Timestamp | null): string {
  if (!ts) return 'Just now';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(ts.toDate());
  } catch {
    return 'Recent';
  }
}

function getTierLabel(tierId: string): string {
  return TRANSACTION_TIERS.find((t) => t.id === tierId)?.label || tierId;
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function AdminQuotesInbox({ onBackToSite }: AdminQuotesInboxProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const [authError, setAuthError] = useState('');

  const [quotes, setQuotes] = useState<StoredQuote[]>([]);
  const [loadingQuotes, setLoadingQuotes] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | QuoteStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser) {
        setIsAuthorizedAdmin(false);
        setCheckingAdmin(false);
        return;
      }

      if (currentUser.emailVerified && currentUser.email === ADMIN_EMAIL) {
        setIsAuthorizedAdmin(true);
        setCheckingAdmin(false);
        return;
      }

      setCheckingAdmin(true);
      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        setIsAuthorizedAdmin(adminSnap.exists());
      } catch {
        setIsAuthorizedAdmin(false);
      } finally {
        setCheckingAdmin(false);
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || !user || !isAuthorizedAdmin) {
      setQuotes([]);
      return;
    }

    setLoadingQuotes(true);
    const path = 'quotes';
    const quotesQuery = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100),
    );

    const unsubscribe = onSnapshot(
      quotesQuery,
      (snapshot) => {
        const items: StoredQuote[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            mode: data.mode === 'consultation' ? 'consultation' : 'quote',
            fullName: String(data.fullName || ''),
            email: String(data.email || ''),
            businessName: String(data.businessName || ''),
            phone: String(data.phone || ''),
            transactionTier: String(data.transactionTier || ''),
            consultationSlot: String(data.consultationSlot || ''),
            services: Array.isArray(data.services) ? data.services.map(String) : [],
            notes: String(data.notes || ''),
            status: (['new', 'contacted', 'quoted', 'closed'].includes(data.status)
              ? data.status
              : 'new') as QuoteStatus,
            adminNotes: String(data.adminNotes || ''),
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
            updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt : null,
          };
        });
        setQuotes(items);
        setLoadingQuotes(false);
      },
      (error) => {
        setLoadingQuotes(false);
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );

    return unsubscribe;
  }, [authReady, user, isAuthorizedAdmin]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign in with Google.';
      setAuthError(msg);
    }
  };

  const handleSignOut = async () => {
    setAuthError('');
    await signOutAdmin();
  };

  const handleStatusChange = async (quoteId: string, nextStatus: QuoteStatus) => {
    setActionError('');
    setUpdatingStatusId(quoteId);
    const path = `quotes/${quoteId}`;
    try {
      await updateDoc(doc(db, 'quotes', quoteId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } catch {
        setActionError('Could not update quote status. Please try again.');
      }
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleSaveNotes = async (quote: StoredQuote) => {
    const nextNotes = (draftNotes[quote.id] ?? quote.adminNotes).trim().slice(0, 2000);
    if (nextNotes === quote.adminNotes) return;

    setActionError('');
    setSavingNoteId(quote.id);
    const path = `quotes/${quote.id}`;
    try {
      await updateDoc(doc(db, 'quotes', quote.id), {
        adminNotes: nextNotes,
        updatedAt: serverTimestamp(),
      });
      setSavedNoteId(quote.id);
      window.setTimeout(() => {
        setSavedNoteId((curr) => (curr === quote.id ? null : curr));
      }, 2000);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } catch {
        setActionError('Could not save internal notes. Please try again.');
      }
    } finally {
      setSavingNoteId(null);
    }
  };

  const handleDeleteQuote = async (quoteId: string) => {
    setActionError('');
    const path = `quotes/${quoteId}`;
    try {
      await deleteDoc(doc(db, 'quotes', quoteId));
      setConfirmDeleteId(null);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch {
        setActionError('Could not delete quote record. Please try again.');
      }
    }
  };

  const filteredQuotes = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase();
    return quotes.filter((quote) => {
      if (statusFilter !== 'all' && quote.status !== statusFilter) {
        return false;
      }
      if (!needle) return true;
      return (
        quote.fullName.toLowerCase().includes(needle) ||
        quote.businessName.toLowerCase().includes(needle) ||
        quote.email.toLowerCase().includes(needle) ||
        quote.phone.toLowerCase().includes(needle) ||
        quote.services.some((service) => service.toLowerCase().includes(needle))
      );
    });
  }, [quotes, statusFilter, searchTerm]);

  const counts = useMemo(
    () => ({
      total: quotes.length,
      newCount: quotes.filter((q) => q.status === 'new').length,
      quotedCount: quotes.filter((q) => q.status === 'quoted').length,
      consultations: quotes.filter((q) => q.mode === 'consultation').length,
    }),
    [quotes],
  );

  const handleExportCsv = () => {
    const headers = [
      'Submitted',
      'Status',
      'Type',
      'Client Name',
      'Business Name',
      'Email',
      'Phone',
      'Monthly Volume',
      'Services',
      'Preferred Slot',
      'Client Notes',
      'Internal Notes',
    ];
    const rows = filteredQuotes.map((q) => [
      formatTimestamp(q.createdAt),
      q.status,
      q.mode,
      q.fullName,
      q.businessName,
      q.email,
      q.phone,
      getTierLabel(q.transactionTier),
      q.services.join('; '),
      q.consultationSlot,
      q.notes,
      q.adminNotes,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => escapeCsvCell(String(cell || ''))).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sumbuddy-quotes-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-[#F8F9FA] py-12 lg:py-16">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-[#0B2239] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to {PRACTICE_INFO.brandName} Website</span>
            </button>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B2239]">
              Received Quotes &amp; Consultations
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Private inbox for reviewing incoming client requests and tracking follow-ups.
            </p>
          </div>

          {user && (
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="truncate max-w-[220px]">{user.email}</span>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-50 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        {!authReady || checkingAdmin ? (
          <div className="mt-12 rounded-lg border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
            Checking your admin session...
          </div>
        ) : !user ? (
          <div className="mx-auto mt-12 max-w-lg rounded-lg border border-slate-200 bg-white p-8">
            <p className="text-xs font-semibold text-[#0F766E]">Owner Sign-In Required</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B2239]">
              Sign in to view received quotes
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Client quote submissions contain private contact details and are protected so only
              the authorized {PRACTICE_INFO.brandName} owner account can access them.
            </p>

            {authError && (
              <p className="mt-4 flex items-center gap-2 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{authError}</span>
              </p>
            )}

            <button
              type="button"
              onClick={handleSignIn}
              className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#0F766E] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#115E59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        ) : !isAuthorizedAdmin ? (
          <div className="mx-auto mt-12 max-w-lg rounded-lg border border-slate-200 bg-white p-8">
            <p className="text-xs font-semibold text-red-700">Access Restricted</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B2239]">
              This account is not authorized
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              You are signed in as <span className="font-medium text-slate-900">{user.email}</span>.
              Please sign out and sign in with the authorized {PRACTICE_INFO.brandName} owner
              Google account to view client quotes.
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-md border border-slate-300 bg-white px-5 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50 cursor-pointer"
            >
              Switch Account
            </button>
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-xs text-slate-500">Total Received</p>
                <p className="mt-1.5 font-mono text-2xl font-medium text-[#0B2239] tabular-nums">
                  {counts.total}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-xs text-slate-500">New Inquiries</p>
                <p className="mt-1.5 font-mono text-2xl font-medium text-[#0F766E] tabular-nums">
                  {counts.newCount}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-xs text-slate-500">Quotes Sent</p>
                <p className="mt-1.5 font-mono text-2xl font-medium text-[#0B2239] tabular-nums">
                  {counts.quotedCount}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-xs text-slate-500">Consultations</p>
                <p className="mt-1.5 font-mono text-2xl font-medium text-[#0B2239] tabular-nums">
                  {counts.consultations}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="tablist"
                aria-label="Filter quotes by status"
                className="inline-flex w-fit flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
              >
                {STATUS_FILTERS.map((filter) => {
                  const selected = statusFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setStatusFilter(filter.id)}
                      className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        selected
                          ? 'bg-white text-[#0B2239] shadow-xs'
                          : 'text-slate-600 hover:text-[#0B2239]'
                      }`}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search client, business, service..."
                    aria-label="Search received quotes"
                    className="min-h-[40px] w-full rounded-md border border-slate-300 bg-white pl-9 pr-3.5 py-2 text-sm text-[#0B2239] placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-2 focus:outline-offset-0 focus:outline-[#0F766E]/20 sm:w-72"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredQuotes.length === 0}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-[#0B2239] whitespace-nowrap transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {actionError && (
              <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{actionError}</span>
              </div>
            )}

            {loadingQuotes ? (
              <div className="rounded-lg border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                Loading received quotes...
              </div>
            ) : filteredQuotes.length === 0 ? (
              <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
                <h2 className="font-display text-lg font-semibold text-[#0B2239]">
                  {quotes.length === 0
                    ? 'No quote requests received yet'
                    : 'No matching quote requests'}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {quotes.length === 0
                    ? 'Every time a visitor submits the quote or consultation form on your website, it will appear here automatically.'
                    : 'Try clearing your search or switching the status filter.'}
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {filteredQuotes.map((quote) => {
                  const currentNotes = draftNotes[quote.id] ?? quote.adminNotes;
                  const notesDirty = currentNotes.trim() !== quote.adminNotes;

                  return (
                    <article
                      key={quote.id}
                      className="rounded-lg border border-slate-200 bg-white p-6"
                    >
                      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-medium text-[#0F766E]">
                              {quote.mode === 'consultation'
                                ? 'Consultation Call'
                                : 'Quote Request'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {formatTimestamp(quote.createdAt)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {getTierLabel(quote.transactionTier)}
                            </span>
                          </div>

                          <h2 className="mt-2 font-display text-xl font-semibold text-[#0B2239]">
                            {quote.businessName}{' '}
                            <span className="font-normal text-slate-500">— {quote.fullName}</span>
                          </h2>

                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                            <a
                              href={`mailto:${quote.email}`}
                              className="underline decoration-slate-300 underline-offset-4 hover:text-[#0F766E]"
                            >
                              {quote.email}
                            </a>
                            {quote.phone && (
                              <>
                                <span aria-hidden="true">·</span>
                                <a
                                  href={`tel:${quote.phone}`}
                                  className="font-mono tabular-nums underline decoration-slate-300 underline-offset-4 hover:text-[#0F766E]"
                                >
                                  {quote.phone}
                                </a>
                              </>
                            )}
                            {quote.mode === 'consultation' && quote.consultationSlot && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>Preferred: {quote.consultationSlot}</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <label htmlFor={`status-${quote.id}`} className="sr-only">
                            Status for {quote.businessName}
                          </label>
                          <select
                            id={`status-${quote.id}`}
                            value={quote.status}
                            disabled={updatingStatusId === quote.id}
                            onChange={(e) =>
                              handleStatusChange(quote.id, e.target.value as QuoteStatus)
                            }
                            className="min-h-[38px] rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0B2239] focus:border-[#0F766E] focus:outline-2 focus:outline-offset-0 focus:outline-[#0F766E]/20 cursor-pointer"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                Status: {opt.label}
                              </option>
                            ))}
                          </select>

                          {confirmDeleteId === quote.id ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleDeleteQuote(quote.id)}
                                className="min-h-[38px] rounded-md bg-red-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-800 cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-[38px] rounded-md border border-slate-300 px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(quote.id)}
                              aria-label={`Delete quote from ${quote.businessName}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <div className="space-y-4 lg:col-span-7">
                          <div>
                            <p className="text-xs font-semibold text-slate-700">
                              Requested Services ({quote.services.length})
                            </p>
                            <p className="mt-1 text-sm text-[#0B2239]">
                              {quote.services.join(' · ')}
                            </p>
                          </div>

                          {quote.notes && (
                            <div>
                              <p className="text-xs font-semibold text-slate-700">
                                Client Software &amp; Notes
                              </p>
                              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                                {quote.notes}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="border-t border-slate-200 pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                          <label
                            htmlFor={`notes-${quote.id}`}
                            className="block text-xs font-semibold text-slate-700"
                          >
                            Internal SumBuddy Notes
                          </label>
                          <textarea
                            id={`notes-${quote.id}`}
                            rows={2}
                            maxLength={2000}
                            value={currentNotes}
                            onChange={(e) =>
                              setDraftNotes((prev) => ({
                                ...prev,
                                [quote.id]: e.target.value,
                              }))
                            }
                            placeholder="Record quoted fee, call summary, or next follow-up date..."
                            className="mt-1.5 w-full rounded-md border border-slate-300 bg-[#F8F9FA] px-3 py-2 text-xs text-[#0B2239] placeholder:text-slate-400 focus:border-[#0F766E] focus:bg-white focus:outline-2 focus:outline-offset-0 focus:outline-[#0F766E]/20"
                          />
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <span className="text-[11px] text-slate-500">
                              {savedNoteId === quote.id ? (
                                <span className="inline-flex items-center gap-1 font-medium text-[#0F766E]">
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  Saved
                                </span>
                              ) : (
                                'Private to admin inbox'
                              )}
                            </span>
                            <button
                              type="button"
                              disabled={!notesDirty || savingNoteId === quote.id}
                              onClick={() => handleSaveNotes(quote)}
                              className="min-h-[34px] rounded-md bg-[#0F766E] px-3.5 py-1 text-xs font-medium text-white transition-colors hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                            >
                              {savingNoteId === quote.id ? 'Saving...' : 'Save Notes'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
