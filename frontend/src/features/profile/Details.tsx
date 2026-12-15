import { Eye } from "@phosphor-icons/react/dist/icons/Eye";
import { useState } from "react";
import { UploadSimple } from "@phosphor-icons/react/dist/icons/UploadSimple";
import { LockSimple } from "@phosphor-icons/react/dist/icons/LockSimple";
import type { ProfileData } from "../../shared/api/client";
type Field = Exclude<keyof ProfileData, "avatar_asset_id" | "public_fields">;
export function Details({
  data,
  business,
  edit,
  image,
  choose,
  remove,
  privacy,
}: {
  data: ProfileData;
  business: boolean;
  edit: (patch: Partial<ProfileData>) => void;
  image?: string;
  choose: () => void;
  remove: () => void;
  privacy: () => void;
}) {
  function caption(key: keyof ProfileData, title: string) {
    return (
      <span className="field-title">
        {title}
        {business && data.public_fields.includes(key) && (
          <span aria-hidden="true">
            <Eye /> Public
          </span>
        )}
      </span>
    );
  }
  function field(k: Field, title: string, placeholder: string) {
    return (
      <label>
        {caption(k, title)}
        <input
          value={data[k]}
          required={k === "display_name"}
          maxLength={150}
          placeholder={placeholder}
          onChange={(e) => edit({ [k]: e.target.value })}
        />
      </label>
    );
  }
  return (
    <>
      <section>
        <h2>Personal details</h2>
        <div className="photo-choice">
          <button type="button" onClick={choose}>
            <UploadSimple />
            {image ? "Replace photo" : "Upload photo"}
          </button>
          {image && (
            <button className="text-action" type="button" onClick={remove}>
              Remove
            </button>
          )}
          <span className="hint">
            JPEG, PNG or WebP up to 8 MB
            {business &&
              data.public_fields.includes("avatar_asset_id") &&
              " · Public photo"}
          </span>
        </div>
        <div className="pair">
          {field("display_name", "Display name", "Your name")}
          {field("location", "Location", "City or region")}
        </div>
      </section>
      {business ? (
        <section>
          <h2>Business details</h2>
          <div className="pair">
            {field("business_name", "Business name", "Studio or brand name")}
            {field("craft", "Craft", "e.g. Hand weaving")}
          </div>
          {field("techniques", "Techniques", "e.g. Plain weave, colourwork")}
          <label>
            {caption("description", "Maker story")}
            <textarea
              rows={3}
              maxLength={1200}
              value={data.description}
              onChange={(e) => edit({ description: e.target.value })}
              placeholder="Describe your materials, process and inspiration."
            />
          </label>
          {field(
            "contact_links",
            "Contact details",
            "Website, social handle or business email",
          )}
          <div className="private-note">
            <LockSimple /> Choose what customers see in{" "}
            <button type="button" className="text-action" onClick={privacy}>
              Public profile
            </button>
          </div>
        </section>
      ) : (
        <Learning data={data} edit={edit} />
      )}
    </>
  );
}
export function Learning({
  data,
  edit,
}: {
  data: ProfileData;
  edit: (patch: Partial<ProfileData>) => void;
}) {
  const levels = ["Beginner", "Intermediate", "Advanced"];
  const [custom, set] = useState(
    !!data.experience_level && !levels.includes(data.experience_level),
  );
  return (
    <section>
      <h2>Learning interests</h2>
      <label>
        Experience level
        <select
          value={custom ? "other" : data.experience_level}
          onChange={(e) => {
            const other = e.target.value === "other";
            set(other);
            edit({ experience_level: other ? "" : e.target.value });
          }}
        >
          <option value="">Choose your level</option>
          {levels.map((k) => (
            <option key={k}>{k}</option>
          ))}
          <option value="other">Describe my experience</option>
        </select>
      </label>
      {custom && (
        <label>
          Experience
          <input
            value={data.experience_level}
            maxLength={150}
            onChange={(e) => edit({ experience_level: e.target.value })}
          />
        </label>
      )}
      <label>
        What would you like to learn?
        <textarea
          maxLength={1200}
          value={data.interests}
          onChange={(e) => edit({ interests: e.target.value })}
          placeholder="e.g. Reading a weaving draft or planning my first scarf"
        />
      </label>
      <div className="private-note">
        <LockSimple /> Your student profile is private.
      </div>
      <a href="/heritage">Practise plain weave</a>
    </section>
  );
}
