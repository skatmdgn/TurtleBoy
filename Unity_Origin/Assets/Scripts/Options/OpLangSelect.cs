using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

public class OpLangSelect : MonoBehaviour
{
    public Dropdown dd;

    private bool onCng = true;

    private void Start()
    {
        List<Dropdown.OptionData> dop = new List<Dropdown.OptionData>();

        for (int i = 0; i < Setting.set.lang.Count; ++i)
            dop.Add(new Dropdown.OptionData() { text = Setting.set.lang[i].lang });

        dd.options = dop;

        if (Setting.set.um.lang != "en")
            dd.value = Setting.set.GetLangIndexName();

        onCng = false;
    }

    public void CngLang()
    {
        if (!onCng)
        {
            Setting.set.um.lang = Setting.set.lang[dd.value].id;
            Setting.set.SaveUserSetting();
            Setting.set.SetLangPath(true);
        }
    }
}
