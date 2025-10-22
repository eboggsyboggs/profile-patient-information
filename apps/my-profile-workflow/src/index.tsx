import '@athena/spark/dist/spark.css';
import Root from '@athena/spark/Root';
import { createRoot } from 'react-dom/client';
import { initI18n } from '~i18n';
import App from './components/workflows/App';

const rootElement = document.getElementById('root');
initI18n();
if (!rootElement)
	throw new Error('document missing root element in index.html');

const root = createRoot(rootElement);
root.render(
	<Root>
		<App />
	</Root>
);
