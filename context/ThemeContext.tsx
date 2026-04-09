'use client'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { themes, defaultTheme, themeToCssVars, type AppTheme, type ThemeName } from '@/theme'

interface ThemeContextValue {
  theme: AppTheme
  themeName: ThemeName
  setTheme: (name: ThemeName) => void
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: defaultTheme,
  themeName: 'dark',
  setTheme: () => undefined,
})

export function ThemeProvider({
  children,
  defaultName = 'dark',
}: {
  children: ReactNode
  defaultName?: ThemeName
}) {
  const [themeName, setThemeName] = useState<ThemeName>(defaultName)
  const theme = themes[themeName]

  useEffect(() => {
    const vars = themeToCssVars(theme)
    const root = document.documentElement
    Object.entries(vars).forEach(([key, value]) => {
      root.style.setProperty(key, value)
    })
  }, [theme])

  return (
    <ThemeContext.Provider value={{ theme, themeName, setTheme: setThemeName }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext)
}
