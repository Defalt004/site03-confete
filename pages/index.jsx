import Head from 'next/head';
import Confete from '../src/Confete';

const title = 'Confete — Festas e buffet em São Paulo';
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
      <link rel="icon" href="/confete.svg" />
    </Head>
    <Confete />
  </>;
}
