import { queryOptions } from "@tanstack/react-query";

import { getMetrics, getUtmRows, listLeads } from "./admin.functions";
import { getLandingAdmin, getLandingVideo } from "./landing.functions";

export const leadsQuery = (original: boolean) =>
  queryOptions({
    queryKey: ["leads", { original }],
    queryFn: () => listLeads({ data: { original } }),
  });

export const metricsQuery = queryOptions({
  queryKey: ["metrics"],
  queryFn: () => getMetrics(),
});

export const landingAdminQuery = queryOptions({
  queryKey: ["landing-admin"],
  queryFn: () => getLandingAdmin(),
});

export const landingVideoQuery = queryOptions({
  queryKey: ["landing-video"],
  queryFn: () => getLandingVideo(),
  staleTime: 60_000,
});

export const utmQuery = queryOptions({
  queryKey: ["metrics", "utm"],
  queryFn: () => getUtmRows(),
});
