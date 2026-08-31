'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  SanitizedAccount,
  ReceiptData,
  NoteBreakdown,
  AtmStatus,
} from '@/types/atm';
import { ScreenHeader } from '@/components/atm/ScreenHeader';
import { Keypad } from '@/components/atm/Keypad';
import { CardReader } from '@/components/atm/CardReader';
import { CashDispenser } from '@/components/atm/CashDispenser';
import { AtmReceipt } from '@/components/atm/AtmReceipt';
import { WelcomeScreen } from '@/components/atm/screens/WelcomeScreen';
import { PinEntryScreen } from '@/components/atm/screens/PinEntryScreen';
import { MainMenuScreen, ScreenType } from '@/components/atm/screens/MainMenuScreen';
import { BalanceScreen } from '@/components/atm/screens/BalanceScreen';
import { WithdrawScreen } from '@/components/atm/screens/WithdrawScreen';
import { DepositScreen } from '@/components/atm/screens/DepositScreen';
import { TransferScreen } from '@/components/atm/screens/TransferScreen';
import { MiniStatementScreen } from '@/components/atm/screens/MiniStatementScreen';
import { ChangePinScreen } from '@/components/atm/screens/ChangePinScreen';
import { AccountInfoScreen } from '@/components/atm/screens/AccountInfoScreen';
import { CardEjectionScreen } from '@/components/atm/screens/CardEjectionScreen';
import { formatCurrency } from '@/lib/utils/formatters';
import { sounds } from '@/lib/utils/audio';
import {
  Printer,
  RotateCcw,
  Cpu,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';

const SESSION_INACTIVITY_SECONDS = 300; // 5 minutes

export const AtmKiosk: React.FC = () => {
  // Navigation & Screen State
  const [screen, setScreen] = useState<ScreenType>('WELCOME');
  const [account, setAccount] = useState<SanitizedAccount | null>(null);

  // Card & Hardware State
  const [isCardInserted, setIsCardInserted] = useState<boolean>(false);
  const [isEjecting, setIsEjecting] = useState<boolean>(false);
  const [isDispensingCash, setIsDispensingCash] = useState<boolean>(false);
  const [dispensedNotes, setDispensedNotes] = useState<NoteBreakdown | null>(null);
  const [dispensedAmount, setDispensedAmount] = useState<number | null>(null);

  // Authentication inputs
  const [accountNumberInput, setAccountNumberInput] = useState<string>('');
  const [pinInput, setPinInput] = useState<string>('');
  const [isCustomAccount, setIsCustomAccount] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');
  const [remainingAttempts, setRemainingAttempts] = useState<number | undefined>(undefined);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Receipt Modal
  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);

  // Session Inactivity Timer
  const [sessionRemainingSeconds, setSessionRemainingSeconds] = useState<number>(
    SESSION_INACTIVITY_SECONDS
  );
  const [showTimeoutWarning, setShowTimeoutWarning] = useState<boolean>(false);

  // ATM Diagnostics
  const [atmStatus, setAtmStatus] = useState<AtmStatus | null>(null);
  const [showDiagnostics, setShowDiagnostics] = useState<boolean>(false);

  // Fetch ATM Status
  const fetchAtmStatus = async () => {
    try {
      const res = await fetch('/api/atm/status');
      const data = await res.json();
      if (data.success && data.data) {
        setAtmStatus(data.data);
      }
    } catch {}
  };

  useEffect(() => {
    fetchAtmStatus();
  }, []);

  // Fetch current account details if active session exists
  const refreshAccount = async () => {
    try {
      const res = await fetch('/api/account');
      const data = await res.json();
      if (data.success && data.data) {
        setAccount(data.data);
        setIsCardInserted(true);
        if (screen === 'WELCOME' || screen === 'PIN_ENTRY') {
          setScreen('MAIN_MENU');
        }
      }
    } catch {}
  };

  useEffect(() => {
    refreshAccount();
  }, []);

  // Reset Session timer on user activity
  const resetActivityTimer = useCallback(() => {
    if (account) {
      setSessionRemainingSeconds(SESSION_INACTIVITY_SECONDS);
      setShowTimeoutWarning(false);
    }
  }, [account]);

  // Handle Session Inactivity Countdown
  useEffect(() => {
    if (!account) return;

    const timer = setInterval(() => {
      setSessionRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleForceLogout();
          return 0;
        }
        if (prev <= 30) {
          setShowTimeoutWarning(true);
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [account]);

  // 1-Click Select Demo Account
  const handleSelectDemoAccount = (accountNum: string, defaultPin = '1234') => {
    setAccountNumberInput(accountNum);
    setPinInput(defaultPin);
    setIsCustomAccount(false);
    setIsCardInserted(true);
    setAuthError('');
    setScreen('PIN_ENTRY');
    resetActivityTimer();
  };

  // Custom Account entry
  const handleCustomCardEntry = () => {
    setAccountNumberInput('');
    setPinInput('');
    setIsCustomAccount(true);
    setIsCardInserted(true);
    setAuthError('');
    setScreen('PIN_ENTRY');
    resetActivityTimer();
  };

  // Login Submit
  const handleLogin = async () => {
    if (!accountNumberInput || pinInput.length !== 4) return;
    setIsLoading(true);
    setAuthError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountNumber: accountNumberInput,
          pin: pinInput,
        }),
      });

      const data = await res.json();

      if (data.success && data.data) {
        sounds.playSuccessChime();
        setAccount(data.data.account);
        setScreen('MAIN_MENU');
        setPinInput('');
        resetActivityTimer();
        fetchAtmStatus();
      } else {
        sounds.playErrorBuzzer();
        setAuthError(data.error || 'Authentication failed.');
        setRemainingAttempts(data.remainingAttempts);
        setPinInput('');
      }
    } catch {
      setAuthError('Connection error during authentication.');
    } finally {
      setIsLoading(false);
    }
  };

  // Logout / Card Ejection
  const handleEjectCard = async () => {
    sounds.playCardEject();
    setIsEjecting(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {}

    setScreen('CARD_EJECTION');
  };

  const handleForceLogout = async () => {
    sounds.playErrorBuzzer();
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    setAccount(null);
    setIsCardInserted(false);
    setIsEjecting(false);
    setScreen('WELCOME');
    setShowTimeoutWarning(false);
  };

  const handleEjectionFinished = () => {
    setAccount(null);
    setIsCardInserted(false);
    setIsEjecting(false);
    setScreen('WELCOME');
    setAccountNumberInput('');
    setPinInput('');
    setDispensedNotes(null);
    setDispensedAmount(null);
  };

  // Withdrawal Handler
  const handleWithdraw = async (amount: number) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/transactions/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      });

      const data = await res.json();

      if (data.success && data.data) {
        sounds.playCashDispense();
        setIsDispensingCash(true);
        setDispensedNotes(data.data.transaction.notesDispensed || null);
        setDispensedAmount(amount);

        setAccount((prev) =>
          prev
            ? {
                ...prev,
                balance: data.data.transaction.balanceAfter,
                todayWithdrawals: prev.todayWithdrawals + amount,
                remainingDailyLimit: Math.max(0, prev.remainingDailyLimit - amount),
              }
            : null
        );

        setScreen('MAIN_MENU');
        setActiveReceipt(data.data.receipt);
        fetchAtmStatus();

        setTimeout(() => {
          setIsDispensingCash(false);
        }, 1800);
      } else {
        sounds.playErrorBuzzer();
        alert(data.error || 'Failed to complete cash withdrawal.');
      }
    } catch {
      alert('Network error during withdrawal.');
    } finally {
      setIsLoading(false);
    }
  };

  // Fast Cash Handler from Main Menu
  const handleFastWithdraw = async (amount: number) => {
    await handleWithdraw(amount);
  };

  // Deposit Handler
  const handleDeposit = async (amount: number) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/transactions/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      });

      const data = await res.json();

      if (data.success && data.data) {
        sounds.playSuccessChime();
        setAccount((prev) =>
          prev
            ? {
                ...prev,
                balance: data.data.transaction.balanceAfter,
              }
            : null
        );

        setScreen('MAIN_MENU');
        setActiveReceipt(data.data.receipt);
        fetchAtmStatus();
      } else {
        sounds.playErrorBuzzer();
        alert(data.error || 'Deposit failed.');
      }
    } catch {
      alert('Network error during deposit.');
    } finally {
      setIsLoading(false);
    }
  };

  // Transfer Handler
  const handleTransfer = async (
    recipientAccountNumber: string,
    amount: number,
    description: string
  ) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/transactions/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipientAccountNumber, amount, description }),
      });

      const data = await res.json();

      if (data.success && data.data) {
        sounds.playSuccessChime();
        setAccount((prev) =>
          prev
            ? {
                ...prev,
                balance: data.data.transaction.balanceAfter,
              }
            : null
        );

        setScreen('MAIN_MENU');
        setActiveReceipt(data.data.receipt);
        fetchAtmStatus();
      } else {
        sounds.playErrorBuzzer();
        alert(data.error || 'Transfer failed.');
      }
    } catch {
      alert('Network error during transfer.');
    } finally {
      setIsLoading(false);
    }
  };

  // Keypad Handlers
  const handleKeypadPress = (key: string) => {
    resetActivityTimer();
    if (screen === 'PIN_ENTRY') {
      if (pinInput.length < 4) {
        setPinInput((prev) => prev + key);
      }
    }
  };

  const handleKeypadClear = () => {
    resetActivityTimer();
    if (screen === 'PIN_ENTRY') {
      setPinInput((prev) => prev.slice(0, -1));
    }
  };

  const handleKeypadCancel = () => {
    resetActivityTimer();
    if (screen === 'PIN_ENTRY' || screen === 'WELCOME') {
      handleEjectionFinished();
    } else if (screen === 'MAIN_MENU') {
      handleEjectCard();
    } else {
      setScreen('MAIN_MENU');
    }
  };

  const handleKeypadEnter = () => {
    resetActivityTimer();
    if (screen === 'PIN_ENTRY') {
      handleLogin();
    }
  };

  // Reset Demo Store
  const handleResetDemoStore = async () => {
    sounds.playKeypadBeep();
    if (confirm('Reset ATM terminal accounts and cash pool to default?')) {
      await fetch('/api/atm/reset', { method: 'POST' });
      setAccount(null);
      setIsCardInserted(false);
      setIsEjecting(false);
      setScreen('WELCOME');
      setPinInput('');
      setAccountNumberInput('');
      setActiveReceipt(null);
      setDispensedNotes(null);
      setDispensedAmount(null);
      fetchAtmStatus();
    }
  };

  // Side Soft Key Action Triggers (8 physical buttons)
  const handleSideKey = (index: number) => {
    sounds.playKeypadBeep(1100, 0.05);
    resetActivityTimer();

    if (screen === 'MAIN_MENU') {
      if (index === 0) setScreen('WITHDRAW');
      if (index === 1) setScreen('BALANCE');
      if (index === 2) setScreen('DEPOSIT');
      if (index === 3) setScreen('MINI_STATEMENT');

      if (index === 4) setScreen('TRANSFER');
      if (index === 5) setScreen('CHANGE_PIN');
      if (index === 6) setScreen('ACCOUNT_INFO');
      if (index === 7) handleEjectCard();
    } else if (screen === 'WELCOME') {
      if (index === 0) handleSelectDemoAccount('1234567890', '1234');
      if (index === 1) handleSelectDemoAccount('9876543210', '5678');
      if (index === 2) handleSelectDemoAccount('5555666677', '9999');
      if (index === 7) handleCustomCardEntry();
    } else if (screen === 'PIN_ENTRY') {
      if (index === 3) handleEjectionFinished();
      if (index === 7) handleLogin();
    } else {
      if (index === 3) {
        setScreen('MAIN_MENU');
      }
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-slate-100 flex flex-col items-center justify-between p-2 sm:p-5 font-sans">
      <p className="text-xs text-emerald-400 font-medium text-center mb-3 select-none">
        Automated Teller Machine • By Your Side
      </p>

      {/* Main ATM Physical Kiosk Chassis */}
      <div className="relative w-full max-w-4xl bg-gradient-to-b from-neutral-800 via-neutral-900 to-neutral-950 rounded-3xl p-4 sm:p-7 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.95)] border-4 border-neutral-700/80">
        {/* Top Canopy Illuminated Bank Sign */}
        <div className="mb-4 bg-[#006a4e] border-2 border-emerald-500/40 rounded-2xl px-2 py-1.5 sm:px-3 sm:py-2 flex items-center justify-between shadow-[0_0_20px_rgba(16,185,129,0.15)] select-none overflow-hidden">
          <img
            src="/lloyds-banking-group.png"
            alt="Lloyds Banking Group"
            className="h-8 sm:h-10 w-auto object-contain object-left"
          />
          <div className="flex items-center gap-2 text-[10px] font-mono text-emerald-100 shrink-0 pl-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>24/7 TERMINAL #7824</span>
          </div>
        </div>

        {/* Screen + Side Function Keys Surround */}
        <div className="flex items-stretch gap-2.5 sm:gap-3.5 mb-5">
          {/* Left Side Soft Keys (4 physical buttons) */}
          <div className="flex flex-col justify-around py-5 gap-2">
            {[0, 1, 2, 3].map((i) => {
              const labels = ['Key 1 (Withdraw)', 'Key 2 (Balance)', 'Key 3 (Deposit)', 'Key 4 (Statement/Back)'];
              return (
                <button
                  key={`left-${i}`}
                  type="button"
                  onClick={() => handleSideKey(i)}
                  className="w-7 sm:w-9 h-11 sm:h-12 rounded-l-md bg-gradient-to-r from-neutral-500 to-neutral-300 hover:from-neutral-400 hover:to-neutral-200 active:from-neutral-600 active:to-neutral-400 shadow-[inset_0_2px_4px_rgba(255,255,255,0.4),0_3px_5px_rgba(0,0,0,0.6)] border border-neutral-500 flex items-center justify-center text-neutral-900 font-bold text-xs transition-transform active:scale-95 group"
                  title={`ATM Soft Key Left ${i + 1}: ${labels[i]}`}
                >
                  <div className="w-2 h-4 border-r-2 border-neutral-700/60 group-hover:border-emerald-700" />
                </button>
              );
            })}
          </div>

          {/* Recessed ATM Glass Display */}
          <div className="flex-1 bg-slate-950 border-4 border-neutral-800 rounded-2xl shadow-[inset_0_0_20px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col min-h-[440px] relative">
            <ScreenHeader
              isLoggedIn={!!account}
              holderName={account?.holderName}
              onLogout={handleEjectCard}
              sessionRemainingSeconds={account ? sessionRemainingSeconds : undefined}
            />

            {/* Screen Viewport Router */}
            <div className="flex-1 flex flex-col bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 relative">
              {screen === 'WELCOME' && (
                <WelcomeScreen
                  onSelectAccount={handleSelectDemoAccount}
                  onInsertCustomCard={handleCustomCardEntry}
                />
              )}

              {screen === 'PIN_ENTRY' && (
                <PinEntryScreen
                  accountNumber={accountNumberInput}
                  pin={pinInput}
                  isCustomAccount={isCustomAccount}
                  onAccountNumberChange={setAccountNumberInput}
                  onSubmit={handleLogin}
                  onCancel={handleEjectionFinished}
                  isLoading={isLoading}
                  error={authError}
                  remainingAttempts={remainingAttempts}
                />
              )}

              {screen === 'MAIN_MENU' && account && (
                <MainMenuScreen
                  account={account}
                  onNavigate={setScreen}
                  onFastWithdraw={handleFastWithdraw}
                  onEjectCard={handleEjectCard}
                />
              )}

              {screen === 'BALANCE' && account && (
                <BalanceScreen
                  account={account}
                  onBack={() => setScreen('MAIN_MENU')}
                  onPrintReceipt={(receipt) => setActiveReceipt(receipt)}
                  onGoToWithdraw={() => setScreen('WITHDRAW')}
                />
              )}

              {screen === 'WITHDRAW' && account && (
                <WithdrawScreen
                  account={account}
                  atmStatus={atmStatus}
                  onBack={() => setScreen('MAIN_MENU')}
                  onWithdraw={handleWithdraw}
                  isLoading={isLoading}
                />
              )}

              {screen === 'DEPOSIT' && account && (
                <DepositScreen
                  account={account}
                  onBack={() => setScreen('MAIN_MENU')}
                  onDeposit={handleDeposit}
                  isLoading={isLoading}
                />
              )}

              {screen === 'TRANSFER' && account && (
                <TransferScreen
                  account={account}
                  onBack={() => setScreen('MAIN_MENU')}
                  onTransfer={handleTransfer}
                  isLoading={isLoading}
                />
              )}

              {screen === 'MINI_STATEMENT' && account && (
                <MiniStatementScreen
                  account={account}
                  onBack={() => setScreen('MAIN_MENU')}
                  onPrintReceipt={(receipt) => setActiveReceipt(receipt)}
                />
              )}

              {screen === 'CHANGE_PIN' && account && (
                <ChangePinScreen
                  account={account}
                  onBack={() => setScreen('MAIN_MENU')}
                  isLoading={isLoading}
                  onSuccess={() => setScreen('MAIN_MENU')}
                />
              )}

              {screen === 'ACCOUNT_INFO' && account && (
                <AccountInfoScreen
                  account={account}
                  onBack={() => setScreen('MAIN_MENU')}
                />
              )}

              {screen === 'CARD_EJECTION' && (
                <CardEjectionScreen
                  cardHolderName={account?.holderName}
                  onComplete={handleEjectionFinished}
                />
              )}
            </div>
          </div>

          {/* Right Side Soft Keys (4 physical buttons) */}
          <div className="flex flex-col justify-around py-5 gap-2">
            {[4, 5, 6, 7].map((i) => {
              const labels = ['Key 5 (Transfer)', 'Key 6 (Change PIN)', 'Key 7 (Account Info)', 'Key 8 (Eject/Exit)'];
              return (
                <button
                  key={`right-${i}`}
                  type="button"
                  onClick={() => handleSideKey(i)}
                  className="w-7 sm:w-9 h-11 sm:h-12 rounded-r-md bg-gradient-to-r from-neutral-300 to-neutral-500 hover:from-neutral-200 hover:to-neutral-400 active:from-neutral-400 active:to-neutral-600 shadow-[inset_0_2px_4px_rgba(255,255,255,0.4),0_3px_5px_rgba(0,0,0,0.6)] border border-neutral-500 flex items-center justify-center text-neutral-900 font-bold text-xs transition-transform active:scale-95 group"
                  title={`ATM Soft Key Right ${i - 3}: ${labels[i - 4]}`}
                >
                  <div className="w-2 h-4 border-l-2 border-neutral-700/60 group-hover:border-emerald-700" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Lower Console: Receipt Printer, Keypad, Card Reader, Cash Dispenser */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4 shadow-inner">
          {/* Left Column: Receipt Slot & Terminal Status */}
          <div className="md:col-span-3 flex flex-col items-center justify-center space-y-3">
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider mb-1">
                Receipt Printer
              </span>
              <div className="w-32 h-2.5 bg-black rounded-full border border-neutral-700 shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)] flex items-center justify-center relative">
                {activeReceipt && (
                  <button
                    onClick={() => setActiveReceipt(activeReceipt)}
                    className="absolute -top-3 px-2 py-0.5 bg-amber-100 text-neutral-950 font-mono text-[9px] font-bold rounded shadow-md border border-amber-300 animate-bounce flex items-center gap-1"
                  >
                    <Printer className="w-3 h-3" />
                    <span>RECEIPT READY</span>
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowDiagnostics(!showDiagnostics)}
              className="text-[11px] font-mono text-slate-400 hover:text-emerald-400 transition-colors flex items-center gap-1 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Terminal Status</span>
            </button>
          </div>

          {/* Center Column: 3D Metal Keypad */}
          <div className="md:col-span-6 flex justify-center">
            <Keypad
              onKeyPress={handleKeypadPress}
              onClear={handleKeypadClear}
              onCancel={handleKeypadCancel}
              onEnter={handleKeypadEnter}
              disabled={screen === 'WELCOME' || screen === 'CARD_EJECTION'}
            />
          </div>

          {/* Right Column: EMV Chip Card Reader */}
          <div className="md:col-span-3 flex justify-center">
            <CardReader
              isCardInserted={isCardInserted}
              isEjecting={isEjecting}
              onInsertCard={handleCustomCardEntry}
              cardHolderName={account?.holderName || 'DEMO USER'}
              maskedCardNumber={account?.maskedAccountNumber || '•••• 7890'}
              disabled={isCardInserted}
            />
          </div>
        </div>

        {/* Bottom Cash Dispenser Chamber */}
        <div className="mt-4 flex justify-center">
          <CashDispenser
            isDispensing={isDispensingCash}
            dispensedNotes={dispensedNotes}
            dispensedAmount={dispensedAmount}
            onCollectCash={() => {
              sounds.playSuccessChime();
              setDispensedNotes(null);
              setDispensedAmount(null);
            }}
          />
        </div>
      </div>

      {/* Inactivity Timeout Warning Modal */}
      {showTimeoutWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-amber-500 p-6 rounded-2xl max-w-sm w-full text-center space-y-4 shadow-2xl animate-in zoom-in-95">
            <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto animate-bounce" />
            <h3 className="text-base font-bold text-white">Session Timeout Warning</h3>
            <p className="text-xs text-slate-300">
              Your ATM session will expire in{' '}
              <strong className="text-amber-400 font-mono text-sm">
                {sessionRemainingSeconds} seconds
              </strong>{' '}
              due to inactivity.
            </p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={handleEjectCard}
                className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Eject Card
              </button>
              <button
                type="button"
                onClick={resetActivityTimer}
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md"
              >
                Continue Session
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Receipt Modal */}
      {activeReceipt && (
        <AtmReceipt
          receipt={activeReceipt}
          onClose={() => {
            setActiveReceipt(null);
            setScreen('MAIN_MENU');
          }}
        />
      )}

      {/* Terminal Cash Status Modal / Drawer */}
      {showDiagnostics && (
        <div className="fixed bottom-4 left-4 right-4 max-w-4xl mx-auto z-40 bg-slate-900/95 border border-slate-700 rounded-2xl p-4 shadow-2xl backdrop-blur-md text-xs font-mono animate-in slide-in-from-bottom">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>ATM Cash Inventory & Terminal Health</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetDemoStore}
                className="px-2.5 py-1 bg-rose-600/30 hover:bg-rose-600/50 text-rose-300 border border-rose-500/40 rounded flex items-center gap-1 text-[11px] transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Terminal Cash</span>
              </button>
              <button
                type="button"
                onClick={() => setShowDiagnostics(false)}
                className="text-slate-400 hover:text-white px-2 py-0.5 rounded"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px]">
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-slate-400 block mb-1">ATM Vault Cash:</span>
              <span className="font-bold text-emerald-400 text-sm">
                {atmStatus ? formatCurrency(atmStatus.totalCash) : '₹1,00,000.00'}
              </span>
            </div>

            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-slate-400 block mb-1">Note Cassettes:</span>
              <span className="text-slate-200">
                ₹500 notes: {atmStatus?.cashInventory[500] ?? 100} | ₹200 notes:{' '}
                {atmStatus?.cashInventory[200] ?? 150} | ₹100 notes:{' '}
                {atmStatus?.cashInventory[100] ?? 200}
              </span>
            </div>

            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-slate-400 block mb-1">Terminal Status:</span>
              <span className="text-emerald-400 font-semibold">
                Online • 256-Bit SSL Encrypted • Ready
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Official Banking Footer */}
      <footer className="mt-4 text-center text-[10px] text-slate-500 select-none max-w-xl mx-auto space-y-1">
        <div>
          Lloyds Bank plc. Registered Office: 25 Gresham Street, London EC2V 7HN.
        </div>
        <div className="flex items-center justify-center gap-3 text-slate-600">
          <span>ATM Terminal #7824</span>
          <span>•</span>
          <button
            onClick={handleResetDemoStore}
            className="hover:text-emerald-400 transition-colors underline"
          >
            Reset Demo Accounts
          </button>
        </div>
      </footer>
    </div>
  );
};
