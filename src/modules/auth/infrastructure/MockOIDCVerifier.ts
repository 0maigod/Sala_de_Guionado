import { jwtVerify, createRemoteJWKSet } from 'jose';

export class MockOIDCVerifier {
  private issuer: string;
  private audience: string;
  private jwksUri: string;

  constructor() {
    this.issuer = process.env.MOCK_OIDC_ISSUER || 'https://mock.auth.local/';
    this.audience = process.env.MOCK_OIDC_AUDIENCE || 'sala-guionistas-api';
    this.jwksUri = process.env.MOCK_OIDC_JWKS_URI || 'https://mock.auth.local/.well-known/jwks.json';
    
    if (process.env.NODE_ENV === 'production' && !process.env.ALLOW_MOCK_AUTH_IN_PROD) {
      throw new Error('Mock OIDC is strictly prohibited in production environments.');
    }
  }

  async verify(token: string) {
    if (process.env.NODE_ENV === 'production' && !process.env.ALLOW_MOCK_AUTH_IN_PROD) {
      throw new Error('Mock OIDC is strictly prohibited in production environments.');
    }

    try {
      // For pure offline testing without a real JWKS endpoint, we might verify with a symmetric key or mock JWKS
      // But user requested cryptographic verification. We will use a local secret for tests if JWKS is not reachable,
      // or we can allow passing a custom secret for test environments.
      
      let payload;
      if (process.env.NODE_ENV === 'test' && process.env.MOCK_JWT_SECRET) {
        const secret = new TextEncoder().encode(process.env.MOCK_JWT_SECRET);
        const result = await jwtVerify(token, secret, {
          issuer: this.issuer,
          audience: this.audience,
          algorithms: ['HS256', 'RS256'],
        });
        payload = result.payload;
      } else {
        const JWKS = createRemoteJWKSet(new URL(this.jwksUri));
        const result = await jwtVerify(token, JWKS, {
          issuer: this.issuer,
          audience: this.audience,
          algorithms: ['RS256'],
        });
        payload = result.payload;
      }

      return payload;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }
}
