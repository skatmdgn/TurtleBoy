using UnityEngine;
using UnityEngine.UI;

public class ResolManager : MonoBehaviour
{
    private Toggle[] reTo = new Toggle[4];
    public OpSoundManager sm;

    private bool onReset = false;

    private void Start()
    {
        for (int i = 0; i < reTo.Length; ++i)
            reTo[i] = transform.GetChild(i).GetComponent<Toggle>();

        if (Setting.set.um.reVal != 1)
        {
            reTo[1].isOn = false;
            reTo[1].interactable = true;

            reTo[Setting.set.um.reVal].interactable = false;

            onReset = true;
            reTo[Setting.set.um.reVal].isOn = true;
            onReset = false;
        }
    }

    public void SetResol(int i)
    {
        if (reTo[i].isOn == true && !onReset)
        {
            Screen.SetResolution(256 * (i + 2), 224 * (i + 2), false);

            reTo[Setting.set.um.reVal].isOn = false;
            reTo[Setting.set.um.reVal].interactable = true;

            reTo[i].interactable = false;

            Setting.set.um.reVal = (byte)i;
            Setting.set.SaveUserSetting();
            sm.PlayClk();
        }
    }

    public void SetFull()
    {
        if (reTo[3].isOn == true && !onReset)
        {
            Screen.SetResolution(256 * 5, 224 * 5, true);

            reTo[Setting.set.um.reVal].isOn = false;
            reTo[Setting.set.um.reVal].interactable = true;

            reTo[3].interactable = false;

            Setting.set.um.reVal = 3;
            Setting.set.SaveUserSetting();
            sm.PlayClk();
        }
    }

    public void PlayCursor(int i)
    {
        if (reTo[i].interactable)
            sm.PlayCursor();
    }
}
