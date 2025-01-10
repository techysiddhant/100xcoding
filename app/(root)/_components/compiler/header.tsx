import { ThemeSelector } from './theme-selector'
import LanguageSelector from './language-selector'
import Link from 'next/link'
import { Blocks, Code2 } from 'lucide-react'
import { RunButton } from './run-button'

export const Header = () => {
    return (
        <div className="relative z-10">
            <div
                className="flex items-center lg:justify-between justify-center 
        bg-dark-400 backdrop-blur-xl p-4 mb-4 rounded-lg"
            >
                <div className="hidden lg:flex items-center gap-8">
                    {/* Navigation */}
                    <nav className="flex items-center space-x-1">
                        <Link
                            href="/snippets"
                            className="relative group flex items-center gap-2 px-4 py-1.5 rounded-lg text-gray-300 
                hover:bg-green-700/50 border border-green-500 hover:border-green-500/50 transition-all duration-300 shadow-lg overflow-hidden"
                        >
                            {/* <div
                                className="absolute inset-0 bg-gradient-to-r from-blue-500/10 
                to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
                            /> */}
                            <Code2 className="w-4 h-4 relative z-10 group-hover:rotate-3 transition-transform" />
                            <span
                                className="text-sm font-medium relative z-10 group-hover:text-white
                 transition-colors"
                            >
                                Snippets
                            </span>
                        </Link>
                    </nav>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3">
                        <ThemeSelector />
                        <LanguageSelector hasAccess={Boolean(1)} />
                    </div>

                    {/* {!convexUser?.isPro && (
            <Link
              href="/pricing"
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg border border-amber-500/20 hover:border-amber-500/40 bg-gradient-to-r from-amber-500/10 
                to-orange-500/10 hover:from-amber-500/20 hover:to-orange-500/20 
                transition-all duration-300"
            >
              <Sparkles className="w-4 h-4 text-amber-400 hover:text-amber-300" />
              <span className="text-sm font-medium text-amber-400/90 hover:text-amber-300">
                Pro
              </span>
            </Link>
          )} */}

                    {/* <SignedIn>
          </SignedIn> */}
                    <RunButton />

                    {/* <div className="pl-3 border-l border-gray-800">
            <HeaderProfileBtn />
          </div> */}
                </div>
            </div>
        </div>
    )
}
