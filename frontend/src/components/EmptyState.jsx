import { Inbox } from 'lucide-react';

const EmptyState = ({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'Try adjusting your search or filter criteria.',
  action = null,
}) => (
  <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white px-6 py-14 text-center">
    <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-[#64748B]">
      <Icon className="h-6 w-6" />
    </div>
    <h3 className="text-base font-semibold text-[#0F172A]">{title}</h3>
    <p className="mt-1.5 text-sm text-[#64748B] max-w-md mx-auto">{description}</p>
    {action && <div className="mt-5 flex justify-center">{action}</div>}
  </div>
);

export default EmptyState;
