import { TableSkeleton } from '../_components/Skeletons';

export default function Loading() {
    return <TableSkeleton rows={8} cols={5} filters />;
}
