import { getContent } from '@/content/read';
import { SitePage } from '@/site/frame/site-page';
import { Home } from '@/site/home/home';

export default function HomePage() {
  return (
    <SitePage>
      <Home content={getContent()} />
    </SitePage>
  );
}
