import * as auth from './auth';
import * as support from './support';
import * as implementation from './implementation';
import * as clients from './clients';
import * as product from './product';
import * as quality from './quality';
import * as sales from './sales';
import * as marketing from './marketing';
import * as businessdev from './businessdev';
import * as notes from './notes';
import * as integrations from './integrations';
import * as billing from './billing';
import * as teams from './teams';
import * as notifications from './notifications';
import * as activity from './activity';
import * as preferences from './preferences';
import * as pulse from './pulse';

export const api = {
  auth,
  support,
  implementation,
  clients,
  product,
  quality,
  sales,
  marketing,
  businessdev,
  notes,
  integrations,
  billing,
  teams,
  notifications,
  activity,
  preferences,
  pulse,
};

export type { ApiResult, ApiError, PaginatedResult } from './types';
export { apiConfig } from './config';
