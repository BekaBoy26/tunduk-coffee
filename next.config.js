const createNextIntlPlugin = require('next-intl/plugin');
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

module.exports = withNextIntl({
  images: { remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }] },

});
