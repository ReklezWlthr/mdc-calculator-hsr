import { Fragment, useState } from 'react'
import '../styles/globals.css'
import '../styles/index.css'
import Head from 'next/head'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StoreProvider } from '@src/data/providers/app_store_provider'
import { Modal } from '@src/presentation/components/modal'
import { Toast } from '@src/presentation/components/toast'

const SITE_URL = 'https://hsr-mdc.vercel.app/'
// what a search result or a shared link shows
const SITE_TITLE = 'MD✦C - Honkai: Star Rail Damage Calculator'
const SITE_DESCRIPTION =
  'Free Honkai: Star Rail (HSR) damage calculator. Set up a team with Light Cones and relics, total a full rotation, and compare builds.'

function MyApp({ Component, pageProps }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
          },
        },
      })
  )

  return (
    <StoreProvider {...pageProps}>
      <Head>
        <link
          href="https://fonts.googleapis.com/css2?family=Nunito:wght@200;300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link href="https://use.fontawesome.com/releases/v6.5.2/css/all.css" rel="stylesheet" />
        <link rel="icon" href="/logo.svg" />
        <title>{SITE_TITLE}</title>
        <meta name="description" content={SITE_DESCRIPTION} />
        <link rel="canonical" href={SITE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:title" content={SITE_TITLE} />
        <meta property="og:description" content={SITE_DESCRIPTION} />
        <meta name="google-site-verification" content="SWAMBA11X0hqeGKH-lQYsBY-qReI16suADm0Iew1UT8" />
      </Head>
      <QueryClientProvider client={queryClient}>
        <Toast />
        <div className="flex flex-col w-screen h-screen max-h-screen overflow-x-hidden min-w-[1440px]">
          <Modal />
          <Component {...pageProps} />
        </div>
      </QueryClientProvider>
    </StoreProvider>
  )
}

export default MyApp
