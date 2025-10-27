import SparkRoot from '@athena/spark/Root';
import '@athena/spark/dist/spark.css';
import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ApolloWrapper from '~lib/apollo';
import { DevConfig, isDev } from '~lib/dev';
import { RoutePath } from '~routes';
import DevSettingsProvider, {
	getDefaultDevConfig,
} from '~shared/dev/DevSettings';
import usePatient from '~shared/stores/usePatient';
import ProfileView from '../Profile';
import EditContactInfo from '../Profile/EditContactInfo';
import EditBillingInfo from '../Profile/EditBillingInfo';
import EditPersonalInfo from '../Profile/EditPersonalInfo';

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
					<BrowserRouter>
						<Routes>
							<Route path="/" element={<ProfileView patient={patient} />} />
							<Route path={RoutePath.Profile} element={<ProfileView patient={patient} />} />
							<Route 
								path={RoutePath.ProfileEditContact} 
								element={<EditContactInfo patient={patient} setPatient={setPatient} />} 
							/>
							<Route 
								path={RoutePath.ProfileEditBilling} 
								element={<EditBillingInfo patient={patient} />} 
							/>
							<Route 
								path={RoutePath.ProfileEditPersonal} 
								element={<EditPersonalInfo patient={patient} setPatient={setPatient} />} 
							/>
						</Routes>
					</BrowserRouter>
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
