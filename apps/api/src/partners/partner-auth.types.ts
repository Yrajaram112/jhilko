export interface PartnerJwtPayload {
  sub: string;
  type: 'partner_access' | 'partner_refresh';
}

export interface AdminJwtPayload {
  sub: string;
  type: 'admin_access';
}
