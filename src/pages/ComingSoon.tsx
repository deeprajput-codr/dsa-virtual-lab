import { PageHeader } from "../components/ui";

interface Props {
  title: string;
  phase: string;
  description: string;
}

// Route placeholder for sections built in later phases. It states plainly what is missing
// and does not present any controls that pretend to work.
export default function ComingSoon({ title, phase, description }: Props) {
  return (
    <div>
      <PageHeader title={title} />
      <div className="card max-w-xl">
        <p className="text-sm font-medium text-primary">Built in {phase}</p>
        <p className="mt-2 text-sm text-muted">{description}</p>
      </div>
    </div>
  );
}
