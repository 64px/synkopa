import React, { useEffect, useRef, useState } from 'react'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import trapPeaks from './beat-peaks.json'

const tracks = [
  { id: 'trap-demo', title: 'Trap Demo', genre: 'Trap', file: 'demo-beat.mp3', peaks: trapPeaks },
]

const format = (seconds) => Number.isFinite(seconds)
  ? Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
  : '0:00'

function TrackAudio({ track, muted, setMuted }) {
  const audio = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState(false)

  useEffect(() => {
    const element = audio.current
    let frame
    const tick = () => {
      setTime(element.currentTime)
      if (!element.paused) frame = requestAnimationFrame(tick)
    }
    const play = () => {
      for (const other of document.querySelectorAll('audio')) if (other !== element) other.pause()
      setError(false)
      setPlaying(true)
      cancelAnimationFrame(frame)
      tick()
    }
    const pause = () => { setPlaying(false); cancelAnimationFrame(frame); setTime(element.currentTime) }
    const load = () => { if (Number.isFinite(element.duration)) setDuration(element.duration) }
    const seek = () => setTime(element.currentTime)
    const failed = () => setError(true)
    const otherPlay = (event) => {
      if (event.target !== element && event.target instanceof HTMLMediaElement) element.pause()
    }
    const handlers = { play, pause, ended: pause, loadedmetadata: load, seeked: seek, error: failed }
    for (const [name, handler] of Object.entries(handlers)) element.addEventListener(name, handler)
    document.addEventListener('play', otherPlay, true)
    if (element.readyState) load()
    if (element.error) failed()
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('play', otherPlay, true)
      for (const [name, handler] of Object.entries(handlers)) element.removeEventListener(name, handler)
      element.pause()
    }
  }, [])

  const toggle = () => {
    const element = audio.current
    if (!element.paused) return element.pause()
    if (element.error) element.load()
    element.play().catch((reason) => {
      if (reason.name !== 'AbortError') setError(true)
    })
  }
  const progress = duration ? time / duration : 0
  return <>
    <div className="beat-player">
      <audio ref={audio} muted={muted} preload="metadata" src={import.meta.env.BASE_URL + 'audio/' + track.file} />
      <Button size="icon" className="beat-play" aria-label={(playing ? 'Pause ' : 'Play ') + track.title} onClick={toggle}>
        {playing ? <Pause fill="currentColor" size={18} /> : <Play fill="currentColor" size={18} />}
      </Button>
      <div className="wave-seek">
        <svg viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true">
          {track.peaks.map((v, i) => <rect key={i} x={i * 4 + 1} y={30 - Math.max(1, v * 26)}
            width="2.4" height={Math.max(2, v * 52)} rx="1"
            fill={i / track.peaks.length < progress ? 'var(--brand)' : 'var(--wave-idle)'} />)}
        </svg>
        <input type="range" min="0" max={duration || 1} step=".05" value={time} disabled={!duration}
          onChange={(event) => { const next = Number(event.target.value); audio.current.currentTime = next; setTime(next) }}
          aria-label={'Seek ' + track.title} />
      </div>
      <Button size="icon" variant="ghost" aria-label={muted ? 'Unmute demo audio' : 'Mute demo audio'}
        onClick={() => setMuted((previous) => !previous)}>
        {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
      </Button>
      <div className="beat-time"><span>{format(time)}</span><span>{format(duration)}</span></div>
    </div>
    {error && <p className="beat-error" role="status">This track could not play. Try pressing Play again.</p>}
  </>
}

export function BeatPlayer() {
  const [selected, setSelected] = useState(tracks[0].id)
  const [muted, setMuted] = useState(false)
  const track = tracks.find(({ id }) => id === selected) ?? tracks[0]
  return <section className="beat-section" aria-labelledby="made-in-synkopa">
    <div className="beat-copy">
      <p className="label" id="made-in-synkopa">Made in Synkopa</p>
      <h3>Listen for yourself.</h3>
    </div>
    <div className="beat-showcase">
      <div className="beat-track">
        {tracks.length > 1
          ? <select aria-label="Choose a track" value={selected} onChange={(event) => setSelected(event.target.value)}>
            {tracks.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          </select>
          : <p className="beat-track-title">{track.title}</p>}
        <p className="beat-track-credit">{[track.genre, track.artist && 'by ' + track.artist, track.credit].filter(Boolean).join(' · ')}</p>
      </div>
      <TrackAudio key={track.id} track={track} muted={muted} setMuted={setMuted} />
    </div>
  </section>
}
