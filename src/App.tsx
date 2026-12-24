import { IoIosArrowDropdown } from 'react-icons/io'

import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react'

type ComboboxProps = {
    isFormular?: boolean
}

const App = ({ isFormular = false }: ComboboxProps) => {
    const comboboxId = useId()
    const listboxId = useId()

    const inputRef = useRef<HTMLInputElement>(null)

    const createResults = (results: string[]) => {
        const seen = new Map<string, number>()
        return results.map((item) => {
            const lowerCaseItem = item.toLowerCase()
            const count = seen.get(lowerCaseItem) ?? 0
            seen.set(lowerCaseItem, count + 1)

            return {
                id: `${encodeURIComponent(lowerCaseItem)}-${count}`,
                label: item,
            }
        })
    }

    const results = useMemo(
        () =>
            createResults([
                'Wittmann',
                'Hohenthanner',
                'Hofbräuhaus',
                'Franziskaner',
                'Wittmann',
                'Paulaner',
                'Augustiner',
                'Haller Löwenbräu',
                'Erdinger',
                'Hohenthanner',
                'Hacker-Pschorr',
            ]),
        []
    )

    const [searchTerm, setSearchTerm] = useState<string>('')
    const [highlightedSearchTerm, setHighlightedSearchTerm] =
        useState<string>('')
    const [filteredResults, setFilteredResults] = useState<
        {
            id: string
            label: string
        }[]
    >(results)
    const [highlightedResult, setHighlightedResult] = useState<
        | {
              id: string
              label: string
          }
        | undefined
    >(undefined)
    const [isResultsVisible, setIsResultsVisible] = useState(false)

    const filterResults = (searchTerm: string) => {
        const newFilteredResults = results.filter((item) =>
            item.label.toLowerCase().startsWith(searchTerm.toLowerCase())
        )
        setFilteredResults(newFilteredResults)
        return newFilteredResults
    }

    const handleBlurInput = () => {
        setIsResultsVisible(false)
        setHighlightedResult(undefined)
    }
    const handleClickInput = () => {
        if (isResultsVisible) {
            return
        }
        setIsResultsVisible(true)
        if (searchTerm.length || highlightedSearchTerm.length) {
            setHighlightedResult(
                filteredResults.find(
                    (item) => item.label === highlightedSearchTerm
                ) ||
                    filteredResults[0] ||
                    undefined
            )
        }
    }
    const handleChangeInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        handleClickInput()

        const newSearchTerm = e.currentTarget.value
        setSearchTerm(newSearchTerm)
        setHighlightedSearchTerm('')

        const newFilteredResults = filterResults(newSearchTerm)
        if (
            !highlightedResult?.label
                .toLowerCase()
                ?.startsWith(newSearchTerm.toLowerCase())
        ) {
            setHighlightedResult(newFilteredResults[0] || undefined)
        }
    }

    const handleClickResult = (item: string) => {
        setSearchTerm(item)
        setIsResultsVisible(false)
        filterResults(item)
        setHighlightedSearchTerm('')
        setHighlightedResult(undefined)
        inputRef.current?.setSelectionRange(item.length, item.length)
    }
    const handleKeyDownResult = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(e.key)) {
            return
        }

        if (!(
            isFormular &&
            e.key === 'Enter' &&
            isResultsVisible &&
            highlightedResult
        )) {
            e.preventDefault()
        }

        if (e.key === 'Escape') {
            setIsResultsVisible(false)
            setHighlightedResult(undefined)
            setSearchTerm('')
            filterResults('')
            setHighlightedSearchTerm('')
        } else if (e.key === 'Enter' && highlightedResult && isResultsVisible) {
            handleClickResult(highlightedResult.label)
        } else if (isResultsVisible) {
            if (e.key === 'ArrowDown') {
                const currentIndex = filteredResults.findIndex(
                    (item) => item.id === highlightedResult?.id
                )
                const nextIndex = currentIndex >= 0 ? currentIndex + 1 : 0
                const nextResult =
                    filteredResults[nextIndex % filteredResults.length]
                setHighlightedResult(nextResult)
                setHighlightedSearchTerm(nextResult?.label)
            } else if (e.key === 'ArrowUp') {
                const currentIndex = filteredResults.findIndex(
                    (item) => item.id === highlightedResult?.id
                )
                const nextIndex =
                    currentIndex > 0
                        ? currentIndex - 1
                        : filteredResults.length - 1
                const nextResult =
                    filteredResults[nextIndex % filteredResults.length]
                setHighlightedResult(nextResult)
                setHighlightedSearchTerm(nextResult?.label)
            }
        } else {
            setIsResultsVisible(true)
        }
    }

    const handleClickButton = () => {
        setIsResultsVisible((prev) => !prev)
        inputRef.current?.focus()
    }

    useLayoutEffect(() => {
        if (highlightedSearchTerm) {
            inputRef.current?.setSelectionRange(
                searchTerm.length,
                highlightedSearchTerm.length
            )
        }
    }, [highlightedSearchTerm, searchTerm])

    return (
        <>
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
                        ? `${listboxId}-${highlightedResult.id}`
                        : undefined
                }
                value={highlightedSearchTerm || searchTerm}
                onBlur={handleBlurInput}
                onChange={handleChangeInput}
                onClick={handleClickInput}
                onKeyDown={(e) => handleKeyDownResult(e)}
                ref={inputRef}
            />
            <button
                aria-label="Open results"
                aria-controls={listboxId}
                aria-expanded={isResultsVisible}
                tabIndex={-1}
                type="button"
                onClick={handleClickButton}
                onMouseDown={(e) => e.preventDefault()}
                className="cursor-pointer"
            >
                <IoIosArrowDropdown
                    className={`${isResultsVisible ? '-rotate-180' : ''} transition-transform duration-200 w-6 h-6`}
                />
            </button>
            <ul
                id={listboxId}
                hidden={!isResultsVisible}
                role="listbox"
                aria-label="results"
                onMouseDown={(e) => e.preventDefault()}
            >
                {filteredResults?.map((item) => {
                    return (
                        <li
                            key={item.id}
                            role="option"
                            id={`${listboxId}-${item.id}`}
                            aria-selected={highlightedResult === item}
                            onClick={() => handleClickResult(item.label)}
                            className={`cursor-pointer ${highlightedResult === item ? 'outline-2 outline-red-500' : ''}`}
                        >
                            {item.label}
                        </li>
                    )
                })}
            </ul>
        </>
    )
}

export default App
