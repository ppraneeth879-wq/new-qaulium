from pydantic_settings import BaseSettings, PydanticBaseSettingsSource, SettingsConfigDict

from lfx.utils.env_alias import sync_prefixed_environment


class FeatureFlags(BaseSettings):
    mvp_components: bool = False

    model_config = SettingsConfigDict(env_prefix="QAULIUM_FEATURE_", extra="ignore")

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        sync_prefixed_environment()
        return (init_settings, env_settings, dotenv_settings, file_secret_settings)


FEATURE_FLAGS = FeatureFlags()
