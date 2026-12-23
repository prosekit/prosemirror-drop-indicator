import { Fragment, Slice } from 'prosemirror-model'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createDropIndicatorPlugin } from './drop-indicator-plugin'
import { createTestView, testSchema } from './test-helpers'
import type { ShowHandler } from './types'

const dragPoint = { x: 24, y: 4 }

describe('createDropIndicatorPlugin', () => {
  beforeEach(() => {
    vi.useRealTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('calls onShow with the computed line when dragging over the view', () => {
    const onShow = vi.fn<ShowHandler>()
    const plugin = createDropIndicatorPlugin({ onShow })
    const { view, destroy } = createTestView({ plugins: [plugin] })

    const dragOver = new DragEvent('dragover', {
      clientX: dragPoint.x,
      clientY: dragPoint.y,
    })
    view.dom.dispatchEvent(dragOver)

    expect(onShow).toHaveBeenCalledTimes(1)
    const [[{ pos, line }]] = onShow.mock.calls
    expect(typeof pos).toBe('number')
    expect(line.p1).toMatchObject({ x: 0, y: 0 })
    expect(line.p2).toMatchObject({ x: 320, y: 0 })

    destroy()
  })

  it('does not emit duplicate onShow callbacks for identical coordinates', () => {
    const onShow = vi.fn<ShowHandler>()
    const plugin = createDropIndicatorPlugin({ onShow })
    const { view, destroy } = createTestView({ plugins: [plugin] })

    const dragOver = () => {
      return view.dom.dispatchEvent(
        new DragEvent('dragover', {
          clientX: dragPoint.x,
          clientY: dragPoint.y,
        }),
      )
    }

    dragOver()
    dragOver()

    expect(onShow).toHaveBeenCalledTimes(1)
    destroy()
  })

  it('updates the line on the next dragover after a scroll', () => {
    const onShow = vi.fn<ShowHandler>()
    const plugin = createDropIndicatorPlugin({ onShow })
    const { view, destroy } = createTestView({ plugins: [plugin] })

    const dragOver = () => {
      return view.dom.dispatchEvent(
        new DragEvent('dragover', {
          clientX: dragPoint.x,
          clientY: dragPoint.y,
        }),
      )
    }

    dragOver()
    expect(onShow).toHaveBeenCalledTimes(1)

    view.dom.style.marginTop = '2px'
    document.dispatchEvent(new Event('scroll'))
    dragOver()

    expect(onShow).toHaveBeenCalledTimes(2)
    const [, [{ line }]] = onShow.mock.calls
    expect(line.p1).toMatchObject({ x: 0, y: 2 })
    expect(line.p2).toMatchObject({ x: 320, y: 2 })

    dragOver()
    expect(onShow).toHaveBeenCalledTimes(2)

    destroy()
  })

<<<<<<< HEAD
  it('drops into the view that received the drop when two views share the plugin', () => {
    const plugin = createDropIndicatorPlugin({})
    const first = createTestView({
      plugins: [plugin],
      paragraphTexts: ['one', 'two', 'three'],
    })
    const second = createTestView({
      plugins: [plugin],
      paragraphTexts: ['other'],
    })
    second.view.dom.parentElement!.style.top = '500px'

    const paragraph = testSchema.node('paragraph', null, [
      testSchema.text('new'),
    ])
    const slice = new Slice(Fragment.from(paragraph), 0, 0)
    const drop = new DragEvent('drop', {
      clientX: 10,
      clientY: 110,
      cancelable: true,
    })
    const handled = first.view.someProp('handleDrop', (handleDrop) => {
      return handleDrop(first.view, drop, slice, false)
    })

    expect(handled).toBe(true)
    const doc = first.view.state.doc
    expect(doc.textBetween(0, doc.content.size, '|')).toBe('one|two|three|new')
    expect(second.view.state.doc.textContent).toBe('other')

    first.destroy()
    second.destroy()
=======
  it('calls onHide at once when the pointer moves to a point without a target', () => {
    const onShow = vi.fn<ShowHandler>()
    const onHide = vi.fn<VoidFunction>()
    let hasTarget = true
    const plugin = createDropIndicatorPlugin({
      onShow,
      onHide,
      onDrag: () => hasTarget,
    })
    const { view, destroy } = createTestView({ plugins: [plugin] })

    const dragOver = (clientY: number) => {
      return view.dom.dispatchEvent(
        new DragEvent('dragover', { clientX: dragPoint.x, clientY }),
      )
    }

    dragOver(4)
    expect(onShow).toHaveBeenCalledTimes(1)
    expect(onHide).not.toHaveBeenCalled()

    hasTarget = false
    dragOver(60)
    dragOver(60)
    expect(onShow).toHaveBeenCalledTimes(1)
    expect(onHide).toHaveBeenCalledTimes(1)

    destroy()
>>>>>>> origin/master
  })

  it('delays and triggers onHide after dragleave', () => {
    vi.useFakeTimers()
    const onHide = vi.fn<VoidFunction>()
    const plugin = createDropIndicatorPlugin({ onHide })
    const { view, destroy } = createTestView({ plugins: [plugin] })

    view.dom.dispatchEvent(new DragEvent('dragleave'))
    expect(onHide).not.toHaveBeenCalled()

    vi.advanceTimersByTime(31)
    expect(onHide).toHaveBeenCalledTimes(1)

    destroy()
  })

  it('does not call onHide after the view is destroyed', () => {
    vi.useFakeTimers()
    const onHide = vi.fn<VoidFunction>()
    const plugin = createDropIndicatorPlugin({ onHide })
    const { view, destroy } = createTestView({ plugins: [plugin] })

    view.dom.dispatchEvent(new DragEvent('dragleave'))
    destroy()

    vi.advanceTimersByTime(31)
    expect(onHide).not.toHaveBeenCalled()
  })
})
