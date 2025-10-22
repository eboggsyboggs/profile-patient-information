import { AuthRoutePath, RoutePath } from '@/Routes';
import BottomSlidePanel from '@athena/spark/BottomSlidePanel';
import IconButton from '@athena/spark/IconButton';
import TabPane from '@athena/spark/TabPane';
import Tabs from '@athena/spark/Tabs';
import Close from '@athena/spark/icons/Close';
import useIsMobile from '@athena/spark/useIsMobile';
import React, { useEffect, useState } from 'react';
import { DevConfig, isDev } from '~lib/dev';
import { useDevSettings } from '~shared/dev/DevSettings';
import Personas from '../../../../../msw/personas';
import styles from './DevMenu.module.scss';
import DevTrayLink from './DevTrayLink';
import DevTrayOverrides from './DevTrayOverrides';
import DevTraySection from './DevTraySection';
import DevTrayToggles from './DevTrayToggles';
import QueriesAndMutations from './QueriesAndMutations';

interface Route {
	label: string;
	slug: string;
	search?: string;
}

const DevTrayList: React.FC<React.PropsWithChildren> = ({ children }) => {
	return (
		<>
			<ul className={`${styles.trayList}  fe_u_list-style--no-bullet`}>
				{children}
			</ul>
		</>
	);
};

export interface ReloadProps {
	/** Call this function if a change in the dev settings requires a reload of the app (like useMocks or setting a JWT) */
	onReload: (config: DevConfig) => void;
}

const DevMenu: React.FC<ReloadProps> = ({ onReload }) => {
	const [showDevMenu, setShowDevMenu] = useState<boolean>(true);
	const isMobile = useIsMobile();
	const [{ devOnlyPersona }, setConfig] = useDevSettings();

	useEffect(() => {
		setConfig({
			devOnlyPersona:
				devOnlyPersona ||
				Personas.find((persona) => persona.name === 'Default'),
		});
	}, []);

	const authRoutes: Array<Route> = [
		{
			label: 'Who are you?',
			slug: `${AuthRoutePath.Base}${AuthRoutePath.WhoAreYou}`,
		},
	];

	const routes: Array<Route> = [{ label: 'Hub Page', slug: RoutePath.Hub }];

	return isDev && showDevMenu ? (
		<BottomSlidePanel heading='Dev Menu' className={styles.slidePanel}>
			<div className={styles.trayActions}>
				<IconButton
					icon={<Close />}
					onClick={() => setShowDevMenu(false)}
					aria-label='Exit Demo Tray'
				/>
			</div>
			<div className={styles.tray}>
				<Tabs>
					<TabPane label='Dynamic Data'>
						<div
							className={`${styles.devTrayGrid} ${!isMobile ? styles.large : ''}`}>
							<DevTraySection title='Navigate'>
								<DevTrayList>
									{routes.map(({ label, slug, search }) => {
										return (
											<DevTrayLink
												key={label}
												title={label}
												slug={slug}
												search={search}
											/>
										);
									})}
									{authRoutes.map(({ label, slug, search }) => {
										return (
											<DevTrayLink
												key={label}
												title={label}
												slug={slug}
												search={search}
											/>
										);
									})}
								</DevTrayList>
							</DevTraySection>
							<DevTraySection title='Toggles'>
								<DevTrayToggles onReload={onReload} />
							</DevTraySection>
							<DevTraySection title='Queries and Mutations'>
								<QueriesAndMutations />
							</DevTraySection>
							<DevTraySection title='Override Default Values'>
								<DevTrayOverrides onReload={onReload} />
							</DevTraySection>
						</div>
					</TabPane>
				</Tabs>
			</div>
		</BottomSlidePanel>
	) : null;
};

export default DevMenu;
