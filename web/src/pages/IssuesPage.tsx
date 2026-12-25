import { IssuesWorkspace } from '@/components/issues/IssuesWorkspace';

export function IssuesPage() {
  return (
    <div className="mx-auto max-w-[1440px] p-4 sm:p-6">
      <IssuesWorkspace heading="Bảng công việc" />
    </div>
  );
}
