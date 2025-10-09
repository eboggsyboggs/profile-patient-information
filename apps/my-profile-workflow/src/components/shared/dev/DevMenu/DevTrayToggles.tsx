import React from 'react';
import { useDevSettings } from '~shared/dev/DevSettings';
import useRolloutToggles, {
	RolloutToggles,
} from '~shared/stores/useRolloutToggles';
import useWorkflowJWT from '~shared/stores/useWorkflowJWT';
import { ReloadProps } from './DevMenu';
import styles from './DevMenu.module.scss';

const DevTrayToggles: React.FC<ReloadProps> = ({ onReload }) => {
	const { isToggleOn, setToggle } = useRolloutToggles();
	const [config, setConfig] = useDevSettings();
	const { setJWT } = useWorkflowJWT();

	const devToggles = [
		{
			defaultChecked: config.useMocks,
			id: 'useMocks',
			label: 'Use Mocks',
			toggle: (checked: boolean) => {
				setConfig({ useMocks: checked });
				setJWT(checked ? 'Fake JWT for useMocks' : '');
				// reloading the entire app here. This is done so all old state is cleared
				// and all required network requests are re-executed
				onReload({ ...config, useMocks: checked });
			},
		},
	];

	const rolloutToggles = Object.entries(RolloutToggles).map(
		([key, toggle]) => ({
			defaultChecked: isToggleOn(toggle),
			id: key,
			label: key,
			toggleKey: toggle,
		})
	);

	return (
		<>
			<div>
				<h4 id='rollout-toggles-table-label' className={styles.trayH4}>
					Rollout Toggles
				</h4>
				<div className={styles.trayDataWrap}>
					<table aria-labelledby='rollout-toggles-table-label'>
						<thead>
							<tr>
								<th>Toggle</th>
								<th>Enabled</th>
							</tr>
						</thead>
						<tbody>
							{rolloutToggles.map((t) => {
								return (
									<tr key={t.id}>
										<td id={t.label}>
											<label htmlFor={t.id}>{t.label}</label>
										</td>
										<td>
											<input
												id={t.id}
												aria-label={t.label}
												onChange={(e) => {
													setToggle(t.toggleKey, Boolean(e.target.checked));
												}}
												type='checkbox'
												checked={t.defaultChecked}
											/>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			</div>
			<br />
			<div>
				<h4 className={styles.trayH4}>Dev Toggles</h4>
				<div className={styles.trayDataWrap}>
					<table>
						<thead>
							<tr>
								<th>Toggle</th>
								<th>Enabled</th>
							</tr>
						</thead>
						<tbody>
							{devToggles.map((t) => {
								return (
									<tr key={t.id}>
										<td>
											<label htmlFor={t.id}>{t.label}</label>
										</td>
										<td>
											<input
												id={t.id}
												aria-label={t.label}
												onChange={(e) => {
													t.toggle(e.target.checked);
												}}
												type='checkbox'
												checked={t.defaultChecked}
											/>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			</div>
		</>
	);
};

export default DevTrayToggles;
