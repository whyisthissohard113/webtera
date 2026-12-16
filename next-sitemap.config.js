// eslint-disable-next-line @typescript-eslint/no-require-imports -- This config uses CommonJS.
const { url } = require('./src/lib/site.json')

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: url,
  generateRobotsTxt: true,
  exclude: ['/privacy', '/icon.svg'],
  robotsTxtOptions: {
    policies: [
      { userAgent: '*', allow: '/' },
    ],
  },
}

