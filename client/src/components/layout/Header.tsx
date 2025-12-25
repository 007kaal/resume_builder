interface HeaderProps {
  onToggleView?: () => void;
  showMobilePreview?: boolean;
}

export function Header({ onToggleView, showMobilePreview }: HeaderProps) {
  return (
    <header className="bg-slate-800 text-white px-6 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Resume Builder</h1>

        {/* Mobile view toggle */}
        {onToggleView && (
          <button
            onClick={onToggleView}
            className="lg:hidden px-4 py-2 bg-slate-700 rounded-lg text-sm hover:bg-slate-600 transition-colors"
          >
            {showMobilePreview ? 'Edit' : 'Preview'}
          </button>
        )}
      </div>
    </header>
  );
}
