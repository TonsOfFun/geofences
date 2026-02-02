import { Head, useForm } from '@inertiajs/react'
import { FormEvent } from 'react'
import { MapIcon } from '@heroicons/react/24/outline'
import type { PageProps } from '@/types'

export default function Login({ flash }: PageProps) {
  const { data, setData, post, processing, errors } = useForm({
    email_address: '',
    password: '',
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    post('/session')
  }

  // Use a minimal layout for login page
  Login.layout = (page: React.ReactNode) => page

  return (
    <>
      <Head title="Sign In" />

      <div className="min-h-screen bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="flex justify-center">
            <MapIcon className="h-12 w-12 text-indigo-400" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-bold text-white">
            Sign in to GeoFences
          </h2>
          <p className="mt-2 text-center text-sm text-gray-400">
            Historical map visualization and 3D modeling
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-gray-800 py-8 px-4 shadow sm:rounded-lg sm:px-10">
            {flash.alert && (
              <div className="mb-4 p-3 bg-red-900/50 border border-red-700 rounded-lg text-red-300 text-sm">
                {flash.alert}
              </div>
            )}

            {flash.notice && (
              <div className="mb-4 p-3 bg-green-900/50 border border-green-700 rounded-lg text-green-300 text-sm">
                {flash.notice}
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300">
                  Email address
                </label>
                <div className="mt-1">
                  <input
                    id="email"
                    name="email_address"
                    type="email"
                    autoComplete="email"
                    required
                    value={data.email_address}
                    onChange={(e) => setData('email_address', e.target.value)}
                    className="block w-full appearance-none rounded-lg border border-gray-600 bg-gray-700 px-3 py-2 text-white placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                  />
                </div>
                {errors.email_address && (
                  <p className="mt-1 text-sm text-red-400">{errors.email_address}</p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                  Password
                </label>
                <div className="mt-1">
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    className="block w-full appearance-none rounded-lg border border-gray-600 bg-gray-700 px-3 py-2 text-white placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                  />
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-red-400">{errors.password}</p>
                )}
              </div>

              <div>
                <button
                  type="submit"
                  disabled={processing}
                  className="flex w-full justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {processing ? 'Signing in...' : 'Sign in'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}
