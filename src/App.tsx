import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { I18nProvider } from '@/hooks/useI18n';
import Layout from '@/components/Layout';
import Home from '@/pages/Home';
import Detail from '@/pages/Detail';
import List from '@/pages/List';
import SearchPage from '@/pages/SearchPage';
import Analyze from '@/pages/Analyze';
import Foods from '@/pages/Foods';
import Favorites from '@/pages/Favorites';
import Stories from '@/pages/Stories';

export default function App() {
  return (
    <I18nProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/detail/:id" element={<Detail />} />
            <Route path="/list" element={<List />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/analyze" element={<Analyze />} />
            <Route path="/foods" element={<Foods />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/stories" element={<Stories />} />
            <Route path="/stories/:id" element={<Stories />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </I18nProvider>
  );
}
