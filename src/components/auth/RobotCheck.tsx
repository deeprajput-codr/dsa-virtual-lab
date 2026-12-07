// "I'm not a robot" tick box. The form only submits after it is ticked.
export default function RobotCheck({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-sm font-medium text-ink">
      <input type="checkbox" className="h-5 w-5 accent-black" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      I&apos;m not a robot
    </label>
  );
}
