import Head from 'next/head';
import Confete from '../src/Confete';

const title = 'Confete — Festas e buffet em São Paulo';
const siteUrl = 'https://site03-confete.vercel.app';
const description = 'Inspire-se com festas, menus e mesas coloridas da Confete. Explore o portfólio conceitual e monte uma prévia de orçamento.';

export default function Page() {
  return <>
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="theme-color" content="#fff0f5" />
      <meta name="page-type" content="service" />
      <meta name="site-kind" content="other" />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="pt_BR" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={siteUrl} />
      <meta property="og:image" content={siteUrl + "/share.jpg"} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:site_name" content="Confete" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={siteUrl + "/share.jpg"} />
      <link rel="canonical" href={siteUrl + "/"} />
      <link rel="icon" href="/confete.svg" />
    </Head>
    <Confete />
  </>;
}
