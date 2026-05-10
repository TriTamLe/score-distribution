import { ConvexProvider, ConvexReactClient } from 'convex/react';
import type { ReactNode } from 'react';
import { convexUrl } from './convexConfig';

type ConvexAppProviderProps = {
  children: ReactNode;
};

const convexClient = convexUrl ? new ConvexReactClient(convexUrl) : null;

export function ConvexAppProvider({ children }: ConvexAppProviderProps) {
  if (!convexClient) return children;

  return <ConvexProvider client={convexClient}>{children}</ConvexProvider>;
}
