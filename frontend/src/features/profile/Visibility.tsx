import type { ProfileData } from "../../shared/api/client";
import { Switch } from "./Account";
import { Eye } from "@phosphor-icons/react/dist/icons/Eye";
import { LockSimple } from "@phosphor-icons/react/dist/icons/LockSimple";
const labels = {
  avatar_asset_id: "Photo or logo",
  display_name: "Display name",
  business_name: "Business name",
  location: "Location",
  craft: "Craft",
  techniques: "Techniques",
  description: "Maker story",
  contact_links: "Contact details",
};
export function Visibility({
  data,
  image,
  update,
}: {
  data: ProfileData;
  image?: string;
  update: (keys: string[]) => void;
}) {
  const keys = Object.keys(labels) as (keyof typeof labels)[];
  const fields = data.public_fields;
  function visible(k: keyof typeof labels) {
    return fields.includes(k)
      ? k === "avatar_asset_id"
        ? image
        : data[k]?.toString().trim()
      : undefined;
  }
  const studio = visible("business_name"),
    name = visible("display_name"),
    avatar = visible("avatar_asset_id");
  return (
    <>
      <section>
        <h2>Public profile</h2>
        <p>
          Choose what appears on all your published product pages. Your sign-in
          email stays private.
        </p>
        <div className="visibility">
          <div>
            {keys.map((k) => (
              <Switch
                key={k}
                title={labels[k]}
                checked={fields.includes(k)}
                onChange={(on) =>
                  update(on ? [...fields, k] : fields.filter((f) => f !== k))
                }
              />
            ))}
          </div>
          <div className="maker-preview">
            <small>
              <Eye /> Customer preview
            </small>
            {keys.some(visible) ? (
              <>
                {avatar && <img src={avatar} alt="Public profile" />}
                <h3>{studio || name}</h3>
                <p>
                  {[studio && name, visible("location")]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <p>
                  {[visible("craft"), visible("techniques")]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <p>{visible("description")}</p>
                {visible("contact_links") &&
                  (/^https:\/\/[^\s]+$/.test(data.contact_links) ? (
                    <a
                      href={data.contact_links}
                      rel="noreferrer"
                      target="_blank"
                    >
                      Contact the maker
                    </a>
                  ) : (
                    <p>{visible("contact_links")}</p>
                  ))}
              </>
            ) : (
              <p>
                <LockSimple /> No maker details to display. Only selected fields
                with content appear here.
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          className="text-action"
          disabled={!fields.length}
          onClick={() => update([])}
        >
          Make all details private
        </button>
      </section>
    </>
  );
}
