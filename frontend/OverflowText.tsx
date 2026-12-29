export function OverflowText({ text }: { text: string }) {
  return (
    <span class="overflow-text" data-overflow-text>
      {text}
    </span>
  );
}
