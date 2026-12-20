import { getModules } from '@valenced/modules/finders'
import { withName } from '@valenced/modules/finders/filters'
import { afterJSX } from '@valenced/react/jsx-runtime'
import { createElement, Fragment } from 'react'
import { FakeJoin } from './button'
import { start } from './fake'

const GUILD_VOICE = 2

export default plugin({
	start({ cleanup }) {
		cleanup(
			start(),
			getModules(
				withName<any>('ChannelInfo'),
				ChannelInfo => {
					cleanup(
						afterJSX(ChannelInfo, (el: any) => {
							const channel = el?.props?.channel
							return channel?.type === GUILD_VOICE
								? createElement(
										Fragment,
										{ key: el.key },
										el,
										createElement(FakeJoin, { channel }),
									)
								: el
						}),
					)
				},
				{ max: 1 },
			),
		)
	},
})
