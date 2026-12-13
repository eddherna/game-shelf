import {useMemo, useState} from "react";
import type {ChangeEvent, KeyboardEvent} from "react";
import {FILTER_PREFIXES, PLATFORM_VALUES, currentToken, suggestionsFor, tokenField} from "../../utils";
import { TEXT } from "../../i18n";
import type { Language } from "../../i18n";
import "./search-input.component.css"

interface SearchInputProps {
    value: string;
    genres: Iterable<string>;
    years: string[];
    onChange: (value: string) => void;
    language: Language;
}

export const SearchInputComponent = ({value, genres, years, onChange, language}: SearchInputProps) => {
    const t = TEXT[language];
    const [highlight, setHighlight] = useState(0);
    const [dismissed, setDismissed] = useState(false);

    const token = currentToken(value);
    // valores que sugiere el desplegable, por campo de filtro
    const filterValues = useMemo(() => ({
        genre: [...genres],
        platform: PLATFORM_VALUES,
        release: years,
        finished: ["true", "false"],
        metallic: ["true", "false"],
        collector: ["true", "false"],
    }), [genres, years]);
    const matches = useMemo(() => suggestionsFor(token, filterValues), [token, filterValues]);
    const show = !dismissed && matches.length > 0;

    // deja la consulta como "@<campo>:<valor> " para poder seguir escribiendo
    const commit = (suggestion: string) => {
        const field = tokenField(token);
        if (!field) {
            return;
        }
        const head = value.slice(0, value.length - token.length);
        onChange(`${head}${FILTER_PREFIXES[field]}${suggestion} `);
        setHighlight(0);
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        setDismissed(false);
        setHighlight(0);
        onChange(event.target.value);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (!show) {
            return;
        }
        if (event.key === "ArrowDown") {
            event.preventDefault();
            setHighlight((index) => (index + 1) % matches.length);
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setHighlight((index) => (index - 1 + matches.length) % matches.length);
        } else if (event.key === "Enter") {
            event.preventDefault();
            commit(matches[highlight]);
        } else if (event.key === "Escape") {
            setDismissed(true);
        }
    };

    return (
        <div className={"searchFilters"}>
            <input
                className="searchInput"
                type="text"
                id={"searchByName"}
                name="search"
                aria-label={t.searchLabel}
                title={t.searchLabel}
                placeholder={t.searchPlaceholder}
                value={value}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
            />
            {show && (
                <ul className="genreSuggestions" role="listbox" aria-label={t.genreListLabel}>
                    {matches.map((suggestion, index) => (
                        <li key={suggestion} role="option" aria-selected={index === highlight}>
                            <button
                                type="button"
                                className={index === highlight ? "genreSuggestion is-active" : "genreSuggestion"}
                                onMouseEnter={() => setHighlight(index)}
                                onClick={() => commit(suggestion)}
                            >
                                {suggestion}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};