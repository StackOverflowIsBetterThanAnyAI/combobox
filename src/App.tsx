import { IoIosArrowDropdown } from 'react-icons/io'

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'

const App = () => {
    const comboboxId = useId()
    const listboxId = useId()

    const buttonRef = useRef<HTMLButtonElement>(null)
    const containerRef = useRef<HTMLUListElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    const results = useMemo(
        () => [
            'Wittmann',
            'Hohenthanner',
            'Hofbräuhaus',
            'Franziskaner',
            'Paulaner',
            'Augustiner',
            'Haller Löwenbräu',
            'Erdinger',
            'Hacker-Pschorr',
        ],
        []
    )

    const [searchTerm, setSearchTerm] = useState<string>('')
    const [highlightedTerm, setHighlightedTerm] = useState<string>('')
    const [filteredResults, setFilteredResults] = useState<string[]>(results)
    const [highlightedResult, setHighlightedResult] = useState<
        string | undefined
    >(undefined)
    const [isResultsVisible, setIsResultsVisible] = useState(false)

    const filterResults = useCallback(
        (searchTerm: string) => {
            const newFilteredResults = results.filter((item) =>
                item.toLowerCase().startsWith(searchTerm.toLowerCase())
            )
            setFilteredResults(newFilteredResults)
            return newFilteredResults
        },
        [results]
    )

    const handleClickInput = () => {
        if (!isResultsVisible) {
            setIsResultsVisible(true)
            if (searchTerm.length || highlightedTerm.length) {
                setHighlightedResult(
                    (filteredResults?.includes(highlightedTerm)
                        ? filteredResults[
                              filteredResults.indexOf(highlightedTerm)
                          ]
                        : filteredResults[0]) || undefined
                )
            }
        }
    }

    const handleChangeInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        handleClickInput()

        const newSearchTerm = e.currentTarget.value
        setSearchTerm(newSearchTerm)
        setHighlightedTerm('')

        const newFilteredResults = filterResults(newSearchTerm)
        if (
            !highlightedResult
                ?.toLowerCase()
                ?.startsWith(newSearchTerm.toLowerCase())
        ) {
            setHighlightedResult(newFilteredResults[0] || undefined)
        }
    }

    const handleClickResult = (item: string) => {
        setSearchTerm(item)
        setIsResultsVisible(false)
        filterResults(item)
        setHighlightedTerm('')
    }

    const handleKeyDownResult = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) {
            return
        }

        e.preventDefault()

        if (e.key === 'Enter' && highlightedResult) {
            handleClickResult(highlightedResult)
        } else if (isResultsVisible) {
            if (e.key === 'ArrowDown') {
                const currentIndex = filteredResults.indexOf(
                    highlightedResult || ''
                )
                const nextIndex = currentIndex >= 0 ? currentIndex + 1 : 0
                const nextResult =
                    filteredResults[nextIndex % filteredResults.length]
                setHighlightedResult(nextResult)
                setHighlightedTerm(nextResult)
            } else if (e.key === 'ArrowUp') {
                const currentIndex = filteredResults.indexOf(
                    highlightedResult || ''
                )
                const nextIndex =
                    currentIndex > 0
                        ? currentIndex - 1
                        : filteredResults.length - 1
                const nextResult =
                    filteredResults[nextIndex % filteredResults.length]
                setHighlightedResult(nextResult)
                setHighlightedTerm(nextResult)
            }
        } else {
            setIsResultsVisible(true)
        }
    }

    const handleClickButton = () => {
        setIsResultsVisible((prev) => !prev)
    }

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (!isResultsVisible) {
                return
            }
            const target = e.target as Node
            const comboboxElements = [
                buttonRef?.current,
                containerRef?.current,
                inputRef?.current,
            ] as HTMLElement[]
            const isInCombobox = comboboxElements.some((item) =>
                item?.contains(target)
            )
            if (!isInCombobox) {
                setIsResultsVisible(false)
                setHighlightedResult(undefined)
            }
        }

        document.addEventListener('click', handleClick)

        return () => {
            document.removeEventListener('click', handleClick)
        }
    }, [isResultsVisible])

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (!isResultsVisible) {
                return
            }
            if (e.key === 'Escape') {
                setIsResultsVisible(false)
                setHighlightedResult(undefined)
                setSearchTerm('')
                filterResults('')
                setHighlightedTerm('')
            }
        }

        document.addEventListener('keydown', handleEscape)

        return () => {
            document.removeEventListener('keydown', handleEscape)
        }
    }, [filterResults, isResultsVisible])

    /*
     *  TODO:
     *  items might be named the same, so we need to use a unique id for each item instead of the item itself
     *  setSelectionRange() for the input field to highlight the text that has not been entered by the user
     */

    return (
        <main>
            <label htmlFor={comboboxId}>Results</label>
            <input
                id={comboboxId}
                type="text"
                role="combobox"
                aria-controls={listboxId}
                aria-expanded={isResultsVisible}
                aria-haspopup="listbox"
                aria-autocomplete="both"
                aria-activedescendant={
                    highlightedResult
                        ? `${listboxId}-${highlightedResult}`
                        : undefined
                }
                value={highlightedTerm || searchTerm}
                onChange={handleChangeInput}
                onClick={handleClickInput}
                onKeyDown={(e) => handleKeyDownResult(e)}
                ref={inputRef}
            />
            <button
                aria-label="Open results"
                aria-controls={listboxId}
                aria-expanded={isResultsVisible}
                ref={buttonRef}
                tabIndex={-1}
                onClick={handleClickButton}
                className="cursor-pointer"
            >
                <IoIosArrowDropdown
                    className={`${isResultsVisible ? '-rotate-180' : ''} transition-transform duration-200`}
                />
            </button>
            <ul
                id={listboxId}
                hidden={!isResultsVisible}
                role="listbox"
                aria-label="results"
                ref={containerRef}
            >
                {filteredResults?.map((item) => {
                    return (
                        <li
                            key={item}
                            role="option"
                            id={`${listboxId}-${item}`}
                            aria-selected={highlightedResult === item}
                            onClick={() => handleClickResult(item)}
                            className={`cursor-pointer ${highlightedResult === item ? 'outline-2 outline-red-500' : ''}`}
                        >
                            {item}
                        </li>
                    )
                })}
            </ul>
        </main>
    )
}

export default App
