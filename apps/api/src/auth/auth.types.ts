export interface JwtPayload {
  sub: string;
  type: 'access' | 'refresh';
}

export interface OtpRecord {
  code: string;
  attempts: number;
}
