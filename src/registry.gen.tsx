// 由 `./kineto sync` 生成，勿手改。新增视频请用 `./kineto new`。
import { Folder } from "remotion";
import { Compositions as V_coffee_life } from "../videos/coffee-life/compositions";
import { Compositions as V_corner_hit } from "../videos/corner-hit/compositions";
import { Compositions as V_kineto_promo } from "../videos/kineto-promo/compositions";
import { Compositions as V_snug_2k } from "../videos/snug-2k/compositions";
import { Compositions as V_snug_asklink } from "../videos/snug-asklink/compositions";
import { Compositions as V_snug_demo } from "../videos/snug-demo/compositions";
import { Compositions as V_snug_promo } from "../videos/snug-promo/compositions";
import { Compositions as V_snug_sunlogin } from "../videos/snug-sunlogin/compositions";
import { Compositions as V_snug_todesk } from "../videos/snug-todesk/compositions";
import { Compositions as V_speakmore_promo } from "../videos/speakmore-promo/compositions";
import { Compositions as V_speakmore_promo_2 } from "../videos/speakmore-promo-2/compositions";
import { Compositions as V_speakmore_promo_3 } from "../videos/speakmore-promo-3/compositions";
import { Compositions as V_speakmore_promo_4 } from "../videos/speakmore-promo-4/compositions";
import { Compositions as V_vidoc_promo } from "../videos/vidoc-promo/compositions";
import { Compositions as V_zephyr_monograph } from "../videos/zephyr-monograph/compositions";

export const Registry: React.FC = () => {
  return (
    <>
      <Folder name="coffee-life">
        <V_coffee_life />
      </Folder>
      <Folder name="corner-hit">
        <V_corner_hit />
      </Folder>
      <Folder name="kineto-promo">
        <V_kineto_promo />
      </Folder>
      <Folder name="snug-2k">
        <V_snug_2k />
      </Folder>
      <Folder name="snug-asklink">
        <V_snug_asklink />
      </Folder>
      <Folder name="snug-demo">
        <V_snug_demo />
      </Folder>
      <Folder name="snug-promo">
        <V_snug_promo />
      </Folder>
      <Folder name="snug-sunlogin">
        <V_snug_sunlogin />
      </Folder>
      <Folder name="snug-todesk">
        <V_snug_todesk />
      </Folder>
      <Folder name="speakmore-promo">
        <V_speakmore_promo />
      </Folder>
      <Folder name="speakmore-promo-2">
        <V_speakmore_promo_2 />
      </Folder>
      <Folder name="speakmore-promo-3">
        <V_speakmore_promo_3 />
      </Folder>
      <Folder name="speakmore-promo-4">
        <V_speakmore_promo_4 />
      </Folder>
      <Folder name="vidoc-promo">
        <V_vidoc_promo />
      </Folder>
      <Folder name="zephyr-monograph">
        <V_zephyr_monograph />
      </Folder>
    </>
  );
};
