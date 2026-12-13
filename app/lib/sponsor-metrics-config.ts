import "server-only";
export function sponsorMetricsEnabled(){return process.env.TRAMASSSO_SPONSOR_METRICS_ENABLED==="true"&&process.env.VERCEL_ENV!=="preview"&&process.env.TRAMASSSO_STAGING_MODE!=="true";}
