export function OverflowText({ text, fullText }: { text: string; fullText?: string }) {
  return (
    <span class="overflow-text" data-overflow-text={fullText ?? ''}>
      {text}
    </span>
  );
}
