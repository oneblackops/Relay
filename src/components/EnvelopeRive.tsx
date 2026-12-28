import { useEffect } from 'react'
import { Fit, Layout, RuntimeLoader, useRive, useViewModelInstanceColor } from '@rive-app/react-canvas'
import wasm from '@rive-app/canvas/rive.wasm?url'

// Serve the runtime from this app. By default it comes from a public CDN.
RuntimeLoader.setWasmUrl(wasm)

const colors = {
  light: { pocket: 0xff262626, fold: 0xff151515, flap: 0xff1b1b1b },
  dark: { pocket: 0xff4a4a55, fold: 0xff373740, flap: 0xff2b2b33 },
}

/** The animated logo from rive/scene.rml: letters rise once, then fan out on hover. */
export default function EnvelopeRive({ src, dark, onFail }: { src: string; dark: boolean; onFail: () => void }) {
  const { rive, RiveComponent } = useRive({ src, artboard: 'Envelope', stateMachine: 'Envelope', autoplay: true, autoBind: true, layout: new Layout({ fit: Fit.Contain }), onLoadError: onFail })
  const vmi = rive?.viewModelInstance
  const { setValue: pocket } = useViewModelInstanceColor('pocket', vmi)
  const { setValue: fold } = useViewModelInstanceColor('fold', vmi)
  const { setValue: flap } = useViewModelInstanceColor('flap', vmi)

  useEffect(() => {
    const c = dark ? colors.dark : colors.light
    pocket(c.pocket); fold(c.fold); flap(c.flap)
  }, [dark, pocket, fold, flap])

  return <RiveComponent aria-hidden style={{ width: 120, height: (120 * 204) / 216 }} />
}
