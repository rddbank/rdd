# ---- Build ----
ARG ELIXIR_IMAGE=elixir:1.15.7-otp-26

FROM ${ELIXIR_IMAGE} AS build
WORKDIR /app

RUN apt-get update -y \
    && apt-get install -y --no-install-recommends build-essential git \
    && rm -rf /var/lib/apt/lists/*

ENV MIX_ENV=prod

# Build context is the monorepo root so the root VERSION.json release manifest
# is available at compile time: docker build -f apps/backend/Dockerfile .
COPY VERSION.json ./
COPY apps/backend/mix.exs apps/backend/mix.lock ./apps/backend/
COPY apps/backend/config ./apps/backend/config
RUN mix local.hex --force && mix local.rebar --force
RUN cd apps/backend && mix deps.get --only prod
RUN cd apps/backend && mix deps.compile

COPY apps/backend/lib ./apps/backend/lib
COPY apps/backend/priv ./apps/backend/priv
RUN cd apps/backend && mix compile
RUN cd apps/backend && mix release

# ---- Runtime ----
FROM debian:bookworm-slim AS runtime

RUN apt-get update -y \
    && apt-get install -y --no-install-recommends \
        ca-certificates libncurses6 libstdc++6 openssl locales \
    && sed -i 's/^# *\(en_US.UTF-8 UTF-8\)/\1/' /etc/locale.gen \
    && locale-gen \
    && rm -rf /var/lib/apt/lists/*

ENV LANG=en_US.UTF-8
WORKDIR /app

RUN useradd --system --create-home --uid 1001 app
COPY --from=build --chown=app:app /app/_build/prod/rel/blockchain_app ./

USER app
EXPOSE 4000

ENV PHX_SERVER=true \
    PORT=4000

CMD ["/app/bin/blockchain_app", "start"]
