import { Username } from '@standardnotes/snjs'
import { ChallengePrompt } from '@standardnotes/services'
import { RefObject, useState } from 'react'

import { WebApplication } from '@/Application/Application'
import { isAndroid } from '@/Utils'

import Button from '../Button/Button'
import Icon from '../Icon/Icon'

import { InputValue } from './InputValue'
import U2FPromptIframeContainer from './U2FPromptIframeContainer'

type Props = {
  application: WebApplication
  onValueChange: (value: InputValue['value'], prompt: ChallengePrompt) => void
  prompt: ChallengePrompt
  buttonRef: RefObject<HTMLButtonElement>
  contextData?: Record<string, unknown>
}

const U2FPrompt = ({ application, onValueChange, prompt, buttonRef, contextData }: Props) => {
  const [authenticatorResponse, setAuthenticatorResponse] = useState<Record<string, unknown> | null>(null)
  const [error, setError] = useState('')
  const isOnAndroidDevice = isAndroid()

  const promptForU2F = async () => {
    const usernameOrError = Username.create((contextData as { username: string }).username)
    if (usernameOrError.isFailed()) {
      setError(usernameOrError.getError())
      return
    }
    const username = usernameOrError.getValue()

    const authenticatorOptionsOrError = await application.getAuthenticatorAuthenticationOptions.execute({
      username: username.value,
    })
    if (authenticatorOptionsOrError.isFailed()) {
      setError(authenticatorOptionsOrError.getError())
      return
    }
    const authenticatorOptions = authenticatorOptionsOrError.getValue()

    const authenticatorResponseJSON = await application
      .mobileDevice()
      .authenticateWithU2F(JSON.stringify(authenticatorOptions))
    if (authenticatorResponseJSON === null) {
      setError('Failed to obtain device response')
      return
    }

    try {
      const authenticatorResponse = JSON.parse(authenticatorResponseJSON)

      setAuthenticatorResponse(authenticatorResponse)
      onValueChange(authenticatorResponse, prompt)
    } catch (error) {
      setError('Failed to parse device response')
    }
  }

  if (isOnAndroidDevice) {
    void promptForU2F()
  } else if (!application.isFullU2FClient) {
    return (
      <U2FPromptIframeContainer
        contextData={contextData}
        apiHost={application.getHost() || window.defaultSyncServer}
        onResponse={(response) => {
          onValueChange(response, prompt)
        }}
      />
    )
  } else {
    return (
      <div className="min-w-76">
        {error && <div className="text-red-500">{error}</div>}
        <Button
          primary
          fullWidth
          colorStyle={authenticatorResponse ? 'success' : 'info'}
          onClick={async () => {
            const usernameOrError = Username.create((contextData as { username: string }).username)
            if (usernameOrError.isFailed()) {
              setError(usernameOrError.getError())
              return
            }
            const username = usernameOrError.getValue()

            const authenticatorResponseOrError = await application.getAuthenticatorAuthenticationResponse.execute({
              username: username.value,
            })

            if (authenticatorResponseOrError.isFailed()) {
              setError(authenticatorResponseOrError.getError())
              return
            }

            const authenticatorResponse = authenticatorResponseOrError.getValue()

            setAuthenticatorResponse(authenticatorResponse)
            onValueChange(authenticatorResponse, prompt)
          }}
          ref={buttonRef}
        >
          {authenticatorResponse ? (
            <span className="flex items-center justify-center gap-3">
              <Icon type="check-circle" />
              Obtained Device Response
            </span>
          ) : (
            'Authenticate Device'
          )}
        </Button>
      </div>
    )
  }
}

export default U2FPrompt
