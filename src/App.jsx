import { useMemo } from 'react';
import Container from 'react-bootstrap/Container';
import Spinner from 'react-bootstrap/Spinner';
import Alert from 'react-bootstrap/Alert';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import VideoGrid from './components/VideoGrid.jsx';
import { useConfig } from './hooks/useConfig.js';
import { useVideoData } from './hooks/useVideoData.js';

function App() {
  const { config, loading: configLoading, error: configError } = useConfig();
  const {
    videos,
    loading: videosLoading,
    error: videosError,
    likeVideo,
    pendingLikeId,
    likedVideoIds,
    isUsingFallback
  } = useVideoData(config);

  const isLoading = configLoading || videosLoading;
  const headline = useMemo(
    () => ({
      title: config?.ui?.eventTitle ?? 'Event Video Awards',
      subtitle: config?.ui?.eventSubtitle ?? 'Vote for your favorite entry!',
      brandColor: config?.ui?.brandColor ?? '#f97316'
    }),
    [config]
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Header headline={headline} />
      <main className="py-10">
        <Container>
          {isLoading && (
            <div className="flex items-center justify-center py-16">
              <Spinner animation="border" role="status" variant="light">
                <span className="visually-hidden">Loading…</span>
              </Spinner>
            </div>
          )}

          {!isLoading && (configError || videosError) && (
            <Alert variant="danger" className="shadow-lg">
              <Alert.Heading>資料載入失敗</Alert.Heading>
              <p>{configError?.message ?? videosError?.message ?? '請稍後再試。'}</p>
            </Alert>
          )}

          {!isLoading && isUsingFallback && (
            <Alert variant="warning" className="shadow-lg">
              已改用內建範例資料顯示結果，請確認 Google Apps Script 部署與權限設定是否正確。
            </Alert>
          )}

          {!isLoading && !videosError && (
            <VideoGrid
              videos={videos}
              likeVideo={likeVideo}
              pendingLikeId={pendingLikeId}
              likedVideoIds={likedVideoIds}
            />
          )}
        </Container>
      </main>
      <Footer brandColor={headline.brandColor} />
    </div>
  );
}

export default App;
