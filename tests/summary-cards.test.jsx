import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import SummaryCards from '../src/components/SummaryCards'

const stats = { total: 134, errors: 27, warnings: 12, activeRules: 3 }

function setup(levelFilter = '') {
    const onSelectLevel = vi.fn()
    render(
        <MemoryRouter>
            <SummaryCards stats={stats} levelFilter={levelFilter} onSelectLevel={onSelectLevel} />
        </MemoryRouter>,
    )
    return onSelectLevel
}

const card = (name) => screen.getByRole('button', { name })

describe('SummaryCards', () => {
    afterEach(cleanup)

    it.each([
        [/Total logs/, ''],
        [/Errors/, 'error'],
        [/Warnings/, 'warn'],
    ])('selects the level for the %s card', (name, level) => {
        const onSelectLevel = setup()
        fireEvent.click(card(name))
        expect(onSelectLevel).toHaveBeenCalledWith(level)
    })

    it('links the active rules card to the alert rules page', () => {
        setup()
        expect(screen.getByRole('link', { name: /Active alert rules/ }).getAttribute('href')).toBe('/alert-rules')
    })

    it.each([
        ['', /Total logs/],
        ['error', /Errors/],
        ['warn', /Warnings/],
    ])('marks only the card matching the "%s" filter as active', (levelFilter, name) => {
        setup(levelFilter)
        expect(screen.getAllByRole('button', { pressed: true })).toEqual([card(name)])
    })

    it.each(['info', 'debug'])('marks no card active for the %s filter', (levelFilter) => {
        setup(levelFilter)
        expect(screen.queryAllByRole('button', { pressed: true })).toEqual([])
    })
})
