import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '../../../dishswap/server/routers';

export const trpc = createTRPCReact<AppRouter>();
