export default function TypingIndicator({ typingUser }) {
  if (!typingUser) return null;

  const label =
    typeof typingUser === 'string'
      ? `${typingUser} is typing...`
      : Array.isArray(typingUser) && typingUser.length > 0
      ? `${typingUser.join(', ')} ${typingUser.length === 1 ? 'is' : 'are'} typing...`
      : 'Someone is typing...';

  return (
    <div className="flex items-center gap-2 px-4 py-1.5 text-xs text-ink-500 animate-fade-in">
      <span className="flex items-center gap-1 rounded-full bg-ink-100/70 px-2.5 py-1">
        <span className="h-1.5 w-1.5 rounded-full bg-violet-600 animate-bounce [animation-delay:-0.3s]" />
        <span className="h-1.5 w-1.5 rounded-full bg-violet-600 animate-bounce [animation-delay:-0.15s]" />
        <span className="h-1.5 w-1.5 rounded-full bg-violet-600 animate-bounce" />
      </span>
      <span className="text-[11px] font-medium text-ink-500 italic">{label}</span>
    </div>
  );
}
