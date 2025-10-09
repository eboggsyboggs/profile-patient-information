import Heading from '@athena/spark/Heading';
import SparkRoot from '@athena/spark/Root';
import '@athena/spark/dist/spark.css';
import React, { useState } from 'react';
import ApolloWrapper from '~lib/apollo';
import { DevConfig, isDev } from '~lib/dev';
import DevSettingsProvider, {
	getDefaultDevConfig,
} from '~shared/dev/DevSettings';
import usePatient from '~shared/stores/usePatient';
import PatientInfoPage from '../PatientInfo';

const DevMenuLazy = React.lazy(
	() =>
		import(
			/* webpackChunkName: "DevMenu" */
			/* webpackPrefetch: true */
			'../../shared/dev/DevMenu'
		)
);

export default function App() {
	const { patient, setPatient } = usePatient();
	const [rerender, setRerender] = useState(0);
	const [appConfig, setConfig] = useState<DevConfig>(getDefaultDevConfig());

	return (
		<SparkRoot key={rerender}>
			<DevSettingsProvider defaultDevSettings={appConfig}>
				<ApolloWrapper>
					<Heading>Hello</Heading>
					<PatientInfoPage patient={patient} setPatient={setPatient} />
					{isDev ? (
						<DevMenuLazy
							onReload={(conf) => {
								setConfig(conf);
								setRerender((prev) => prev + 1);
							}}
						/>
					) : null}
				</ApolloWrapper>
			</DevSettingsProvider>
		</SparkRoot>
	);
}
