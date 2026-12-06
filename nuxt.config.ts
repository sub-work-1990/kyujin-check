import { SITE } from './shared/site'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  modules: ['nuxt-auth-utils', 'nitro-cloudflare-dev'],
  css: ['~/assets/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'ja' },
      title: SITE.name,
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: SITE.description },
        { name: 'theme-color', content: '#e9f6fc' },
      ],
    },
  },
  nitro: {
    preset: 'cloudflare_module',
    cloudflare: { deployConfig: false, nodeCompat: true },
    experimental: { tasks: true },
  },
  runtimeConfig: {
    session: { password: '', maxAge: 60 * 60 * 24 * 30 },
    anthropicApiKey: '',
    stripeSecretKey: '',
    stripeWebhookSecret: '',
    stripePriceId: '',
    stripePriceIdYearly: '',
    resendApiKey: '',
    mailFrom: '',
    cronSecret: '',
    public: {
      siteUrl: 'http://localhost:3000',
      sellerName: 'binary2',
      sellerEmail: '',
      /** GA4 測定ID（G-XXXXXXX）。空なら計測しない */
      gaId: '',
      serviceId: SITE.id,
    },
  },
})
