import { TableSkeleton } from '../_components/Skeletons';

export default function Loading() {
    return <TableSkeleton rows={8} cols={6} filters />;
}
