/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: 'https://webtera.co.za',
  generateRobotsTxt: true,
  robotsTxtOptions: {
    policies: [
      { userAgent: '*', allow: '/' },
    ],
  },
}

