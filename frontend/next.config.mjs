export default {
  async rewrites() {
    return [{ source: '/api/:path*', destination: 'http://api:3001/api/:path*' }];
  }
};
